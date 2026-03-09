import { useEffect, useState, useCallback } from 'react';
import type { Course } from '../types/course';
import CourseService from '../services/CourseService';
import { CourseCard } from '../components/CourseCard';
import { Button } from '../components/ui/button';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCoursePolling } from '../hooks/useCoursePolling';
import { useVoice } from '@/context/VoiceContext';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Voice Context
    const { lastTranscript, speak } = useVoice();
    const navigate = useNavigate();

    useCoursePolling(courses, setCourses);

    const fetchCourses = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await CourseService.getAllCourses();
            setCourses(data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Failed to load courses. Please try again.');
            toast.error('Failed to load courses');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

    const handleDeleteCourse = async (courseId: string) => {
        toast.promise(CourseService.deleteCourse(courseId), {
            loading: 'Deleting course...',
            success: () => {
                setCourses(prev => prev.filter(c => c.id !== courseId));
                speak("Cours supprimé.");
                return 'Course deleted successfully.';
            },
            error: 'Failed to delete course.',
        });
    };

    // Voice Control Logic
    useEffect(() => {
        if (!lastTranscript) return;
        const command = lastTranscript.toLowerCase();

        console.log("Dashboard command:", command);

        // List courses navigation (basic implementation)
        if (command.includes('ouvrir le cours') || command.includes('open course')) {
            const parts = command.split(/cours/);
            if (parts.length > 1) {
                const keyword = parts[parts.length - 1].trim();
                const found = courses.find(c => c.title.toLowerCase().includes(keyword));
                if (found) {
                    navigate(`/courses/${found.id}`);
                    speak(`Ouverture du cours sur ${found.title}`);
                } else {
                    speak("Cours non trouvé.");
                }
            }
        }

    }, [lastTranscript, courses]);

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Header Section */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-800">My Learning</h1>
                    <p className="text-muted-foreground">Manage your courses and track your progress.</p>
                </div>
                {/* Create Button removed from here (Moved to Sidebar) */}
            </div>

            {/* Content Section */}
            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : error ? (
                <div className="text-center text-red-500 py-10">
                    <p>{error}</p>
                    <Button variant="outline" onClick={fetchCourses} className="mt-4">Retry</Button>
                </div>
            ) : courses.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed rounded-lg bg-muted/50">
                    <h3 className="text-lg font-semibold">No courses yet</h3>
                    <p className="text-muted-foreground mb-4">Get started by creating your first AI-powered course using the button in the sidebar.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((course: Course) => (
                        <CourseCard key={course.id} course={course} onDelete={handleDeleteCourse} />
                    ))}
                </div>
            )}
        </div>
    );
}