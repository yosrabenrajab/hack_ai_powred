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
import { X } from 'lucide-react';

const PREDEFINED_PREFERENCES = {
    "Learning Style": ["Project-Based", "Theoretical", "Visual", "Hands-On", "Auditory"],
    "Teaching Approach": ["Formal", "Friendly", "Direct", "Mentor-Guided", "Self-Paced"],
    "Interest Areas": ["Web Development", "Data Science", "Cybersecurity", "AI/ML", "Mobile Dev", "Cloud Computing", "DevOps"]
};

const ProfilePage: React.FC = () => {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // States for form inputs
    const [bio, setBio] = useState('');
    const [experienceLevels, setExperienceLevels] = useState<ExperienceLevel[]>([]);
    const [learningPreferences, setLearningPreferences] = useState<string[]>([]);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [coverPreview, setCoverPreview] = useState<string | null>(null);

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    // Fetch initial profile data
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data } = await ProfileService.getProfile();
                setProfile(data);
                setBio(data.bio);
                setExperienceLevels(data.experience_levels.map(exp => ({ ...exp, id: uuidv4() })));
                setLearningPreferences(data.learning_preferences);
                setAvatarPreview(data.avatar);
                setCoverPreview(data.cover_image);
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
            toast.success("Profile updated successfully!");
        } catch (error) {
            toast.error("Failed to update profile.");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="container mx-auto p-8 text-center">Loading profile...</div>;

    return (
        <div className="container mx-auto max-w-4xl p-4 md:p-8">
            <div className="space-y-8">
                {/* Visuals Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Visual Identity</CardTitle>
                        <CardDescription>Update your avatar and cover images.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <Label className="font-semibold">Cover Image</Label>
                            <div
                                className="mt-2 w-full h-48 rounded-lg border bg-muted bg-cover bg-center flex items-center justify-center text-muted-foreground"
                                style={{ backgroundImage: coverPreview ? `url(${coverPreview})` : 'none' }}
                            >
                                {!coverPreview && <span>No Cover Image</span>}
                            </div>
                            <div className="flex gap-2 mt-2">
                                <Button variant="outline" size="sm" onClick={() => coverInputRef.current?.click()}>Change Cover</Button>
                                {coverPreview && <Button variant="destructive" size="sm" onClick={() => { setCoverFile(null); setCoverPreview(null); /* TODO: Handle deletion on save */ }}>Remove</Button>}
                                <Input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, 'cover')} />
                            </div>
                        </div>

                        <div>
                            <Label className="font-semibold">Avatar</Label>
                            <div className="mt-2 flex items-center gap-4">
                                <Avatar className="h-24 w-24 border">
                                    <AvatarImage src={avatarPreview || ''} />
                                    <AvatarFallback className="text-2xl">{profile?.username.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" onClick={() => avatarInputRef.current?.click()}>Change Avatar</Button>
                                    {avatarPreview && <Button variant="destructive" size="sm" onClick={() => { setAvatarFile(null); setAvatarPreview(null); /* TODO: Handle deletion on save */ }}>Remove</Button>}
                                    <Input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, 'avatar')} />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* About You Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>About You</CardTitle>
                        <CardDescription>A brief description of yourself.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Label htmlFor="bio" className="font-semibold">Bio</Label>
                        <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell us a little about yourself" className="mt-2 min-h-[100px]" />
                    </CardContent>
                </Card>

                {/* Experience Levels Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Experience Levels</CardTitle>
                        <CardDescription>Let us know your expertise in different domains.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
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
                    </CardContent>
                </Card>

                {/* Learning Preferences Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <span>Learning Preferences</span>
                            <Badge variant="secondary" className="text-xs">
                                {learningPreferences.length} selected
                            </Badge>
                        </CardTitle>
                        <CardDescription>
                            Select tags that describe your learning style and interests. Choose from different categories below.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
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
                    </CardContent>
                </Card>

                <div className="flex justify-end p-6">
                    <Button onClick={handleSave} disabled={isSaving} size="lg">{isSaving ? 'Saving...' : 'Save All Changes'}</Button>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;