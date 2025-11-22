import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import ProfileService from '@/services/ProfileService';
import type { Profile, ExperienceLevel, ProfileUpdateData } from '@/types/profile';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Edit2, Save, XCircle, User, Briefcase, Heart } from 'lucide-react';

const PREDEFINED_PREFERENCES = {
    "Learning Style": ["Project-Based", "Theoretical", "Visual", "Hands-On", "Auditory"],
    "Teaching Approach": ["Formal", "Friendly", "Direct", "Mentor-Guided", "Self-Paced"],
    "Interest Areas": ["Web Development", "Data Science", "Cybersecurity", "AI/ML", "Mobile Dev", "Cloud Computing", "DevOps"]
};

const ProfilePage: React.FC = () => {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);

    // States for form inputs
    const [bio, setBio] = useState('');
    const [experienceLevels, setExperienceLevels] = useState<ExperienceLevel[]>([]);
    const [learningPreferences, setLearningPreferences] = useState<string[]>([]);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [coverPreview, setCoverPreview] = useState<string | null>(null);

    // Store original values for cancel
    const [originalBio, setOriginalBio] = useState('');
    const [originalExperienceLevels, setOriginalExperienceLevels] = useState<ExperienceLevel[]>([]);
    const [originalLearningPreferences, setOriginalLearningPreferences] = useState<string[]>([]);
    const [originalAvatarPreview, setOriginalAvatarPreview] = useState<string | null>(null);
    const [originalCoverPreview, setOriginalCoverPreview] = useState<string | null>(null);

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    // Fetch initial profile data
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data } = await ProfileService.getProfile();
                setProfile(data);

                // Set current values
                const expWithIds = data.experience_levels.map(exp => ({ ...exp, id: uuidv4() }));
                setBio(data.bio);
                setExperienceLevels(expWithIds);
                setLearningPreferences(data.learning_preferences);
                setAvatarPreview(data.avatar);
                setCoverPreview(data.cover_image);

                // Set original values
                setOriginalBio(data.bio);
                setOriginalExperienceLevels(expWithIds);
                setOriginalLearningPreferences(data.learning_preferences);
                setOriginalAvatarPreview(data.avatar);
                setOriginalCoverPreview(data.cover_image);
            } catch (error) {
                toast.error("Failed to load profile.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
        const file = e.target.files?.[0];
        if (file) {
            const previewUrl = URL.createObjectURL(file);
            if (type === 'avatar') {
                setAvatarFile(file);
                setAvatarPreview(previewUrl);
            } else {
                setCoverFile(file);
                setCoverPreview(previewUrl);
            }
        }
    };

    // --- Experience Levels Management ---
    const addExperienceLevel = () => {
        setExperienceLevels([...experienceLevels, { id: uuidv4(), domain: '', level: 'Beginner' }]);
    };
    const updateExperienceLevel = (id: string, field: 'domain' | 'level', value: string) => {
        setExperienceLevels(experienceLevels.map(exp => exp.id === id ? { ...exp, [field]: value } : exp));
    };
    const removeExperienceLevel = (id: string) => {
        setExperienceLevels(experienceLevels.filter(exp => exp.id !== id));
    };

    // --- Learning Preferences Management ---
    const togglePreference = (preference: string) => {
        setLearningPreferences(prev =>
            prev.includes(preference) ? prev.filter(p => p !== preference) : [...prev, preference]
        );
    };

    const handleEdit = () => {
        setIsEditMode(true);
    };

    const handleCancel = () => {
        // Reset to original values
        setBio(originalBio);
        setExperienceLevels([...originalExperienceLevels]);
        setLearningPreferences([...originalLearningPreferences]);
        setAvatarPreview(originalAvatarPreview);
        setCoverPreview(originalCoverPreview);
        setAvatarFile(null);
        setCoverFile(null);
        setIsEditMode(false);
    };

    const handleSave = async () => {
        setIsSaving(true);
        const updateData: ProfileUpdateData = {
            bio,
            experience_levels: experienceLevels.map(({ domain, level }) => ({ domain, level })),
            learning_preferences: learningPreferences,
        };
        if (avatarFile) updateData.avatar = avatarFile;
        if (coverFile) updateData.cover_image = coverFile;

        try {
            const { data } = await ProfileService.updateProfile(updateData);
            setProfile(data);

            // Update original values
            const expWithIds = data.experience_levels.map(exp => ({ ...exp, id: uuidv4() }));
            setOriginalBio(data.bio);
            setOriginalExperienceLevels(expWithIds);
            setOriginalLearningPreferences(data.learning_preferences);
            setOriginalAvatarPreview(data.avatar);
            setOriginalCoverPreview(data.cover_image);

            setExperienceLevels(expWithIds);
            setAvatarFile(null);
            setCoverFile(null);

            toast.success("Profile updated successfully!");
            setIsEditMode(false);
        } catch (error) {
            toast.error("Failed to update profile.");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="container mx-auto p-8 text-center">Loading profile...</div>;

    return (
        <div className="container mx-auto max-w-4xl p-4 md:p-8">
            {/* Header with Edit Button */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Profile</h1>
                    <p className="text-muted-foreground mt-1">
                        {isEditMode ? 'Edit your profile information' : 'View your profile information'}
                    </p>
                </div>
                {!isEditMode && (
                    <Button onClick={handleEdit} size="lg" className="gap-2">
                        <Edit2 className="h-4 w-4" />
                        Edit Profile
                    </Button>
                )}
            </div>

            <div className="space-y-8">
                {/* Cover and Avatar Section */}
                <Card>
                    <CardContent className="p-0">
                        {/* Cover Image */}
                        <div
                            className="w-full h-48 rounded-t-lg bg-muted bg-cover bg-center flex items-center justify-center text-muted-foreground relative overflow-hidden"
                            style={{ backgroundImage: coverPreview ? `url(${coverPreview})` : 'none' }}
                        >
                            {!coverPreview && <span className="text-lg">No Cover Image</span>}
                            {isEditMode && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center gap-2 opacity-0 hover:opacity-100 transition-opacity">
                                    <Button variant="secondary" size="sm" onClick={() => coverInputRef.current?.click()}>
                                        Change Cover
                                    </Button>
                                    {coverPreview && (
                                        <Button variant="destructive" size="sm" onClick={() => { setCoverFile(null); setCoverPreview(null); }}>
                                            Remove
                                        </Button>
                                    )}
                                    <Input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, 'cover')} />
                                </div>
                            )}
                        </div>

                        {/* Avatar and Basic Info */}
                        <div className="p-6 flex items-center gap-6">
                            <div className="relative">
                                <Avatar className="h-32 w-32 border-4 border-background shadow-lg">
                                    <AvatarImage src={avatarPreview || ''} />
                                    <AvatarFallback className="text-4xl font-semibold">
                                        {profile?.username.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                {isEditMode && (
                                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                        <Button variant="secondary" size="sm" onClick={() => avatarInputRef.current?.click()}>
                                            Edit
                                        </Button>
                                        <Input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, 'avatar')} />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold">{profile?.username}</h2>
                                <p className="text-muted-foreground">{profile?.email}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* About You Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            About You
                        </CardTitle>
                        <CardDescription>A brief description of yourself.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isEditMode ? (
                            <>
                                <Label htmlFor="bio" className="font-semibold">Bio</Label>
                                <Textarea
                                    id="bio"
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    placeholder="Tell us a little about yourself"
                                    className="mt-2 min-h-[100px]"
                                />
                            </>
                        ) : (
                            <div className="text-foreground whitespace-pre-wrap">
                                {bio || <span className="text-muted-foreground italic">No bio added yet.</span>}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Experience Levels Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Briefcase className="h-5 w-5" />
                            Experience Levels
                        </CardTitle>
                        <CardDescription>Your expertise in different domains.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isEditMode ? (
                            <>
                                <div className="space-y-3">
                                    {experienceLevels.map((exp) => (
                                        <div key={exp.id} className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] items-center gap-2">
                                            <Input placeholder="Domain (e.g., Python)" value={exp.domain} onChange={(e) => updateExperienceLevel(exp.id, 'domain', e.target.value)} />
                                            <Select value={exp.level} onValueChange={(value) => updateExperienceLevel(exp.id, 'level', value)}>
                                                <SelectTrigger className="w-full md:w-[180px]"><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Beginner">Beginner</SelectItem>
                                                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                                                    <SelectItem value="Expert">Expert</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Button variant="ghost" size="icon" onClick={() => removeExperienceLevel(exp.id)} className="text-muted-foreground hover:text-destructive">
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                                <Button variant="outline" onClick={addExperienceLevel}>Add Experience</Button>
                            </>
                        ) : (
                            <div className="flex flex-wrap gap-3">
                                {experienceLevels.length > 0 ? (
                                    experienceLevels.map((exp) => (
                                        <Badge key={exp.id} variant="secondary" className="px-4 py-2 text-sm">
                                            <span className="font-semibold">{exp.domain}</span>
                                            <span className="mx-2">•</span>
                                            <span className={
                                                exp.level === 'Expert' ? 'text-green-500' :
                                                    exp.level === 'Intermediate' ? 'text-blue-500' :
                                                        'text-yellow-500'
                                            }>
                                                {exp.level}
                                            </span>
                                        </Badge>
                                    ))
                                ) : (
                                    <span className="text-muted-foreground italic">No experience levels added yet.</span>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Learning Preferences Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Heart className="h-5 w-5" />
                            Learning Preferences
                            {!isEditMode && learningPreferences.length > 0 && (
                                <Badge variant="secondary" className="text-xs ml-auto">
                                    {learningPreferences.length} selected
                                </Badge>
                            )}
                        </CardTitle>
                        <CardDescription>
                            {isEditMode
                                ? 'Select tags that describe your learning style and interests.'
                                : 'Your learning style and interests.'
                            }
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {isEditMode ? (
                            <>
                                {Object.entries(PREDEFINED_PREFERENCES).map(([category, preferences]) => (
                                    <div key={category} className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                                                {category}
                                            </h4>
                                            <div className="h-px bg-border flex-1" />
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {preferences.map(pref => {
                                                const isSelected = learningPreferences.includes(pref);
                                                return (
                                                    <button
                                                        key={pref}
                                                        onClick={() => togglePreference(pref)}
                                                        className={`
                                                            inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200
                                                            ${isSelected
                                                                ? 'bg-primary text-primary-foreground shadow-sm scale-105'
                                                                : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent hover:border-border'
                                                            }
                                                        `}
                                                    >
                                                        {isSelected && (
                                                            <span className="w-1.5 h-1.5 bg-current rounded-full" />
                                                        )}
                                                        {pref}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}

                                {learningPreferences.length > 0 && (
                                    <div className="pt-4 border-t">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Your selection:
                                            </span>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setLearningPreferences([])}
                                                className="text-muted-foreground hover:text-destructive"
                                            >
                                                Clear all
                                            </Button>
                                        </div>
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {learningPreferences.map(pref => (
                                                <Badge
                                                    key={pref}
                                                    variant="default"
                                                    className="text-xs"
                                                >
                                                    {pref}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                {learningPreferences.length > 0 ? (
                                    Object.entries(PREDEFINED_PREFERENCES).map(([category, preferences]) => {
                                        const selectedInCategory = preferences.filter(p => learningPreferences.includes(p));
                                        if (selectedInCategory.length === 0) return null;

                                        return (
                                            <div key={category} className="space-y-3">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                                                        {category}
                                                    </h4>
                                                    <div className="h-px bg-border flex-1" />
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {selectedInCategory.map(pref => (
                                                        <Badge key={pref} variant="default" className="px-3 py-1.5">
                                                            {pref}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <span className="text-muted-foreground italic">No learning preferences selected yet.</span>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Action Buttons - Only in Edit Mode */}
                {isEditMode && (
                    <div className="flex justify-end gap-3 p-6 border-t bg-muted/30 rounded-lg">
                        <Button onClick={handleCancel} variant="outline" size="lg" className="gap-2">
                            <XCircle className="h-4 w-4" />
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={isSaving} size="lg" className="gap-2">
                            <Save className="h-4 w-4" />
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfilePage;