import { useEffect, useState, useCallback } from 'react';
import type { Course } from '../types/course';
import CourseService from '../services/CourseService';
import { CourseCard } from '../components/CourseCard';
import { Button } from '../components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { CreateCourseWizard } from '../components/wizards/CreateCourseWizard';
import { useCoursePolling } from '../hooks/useCoursePolling';

export default function DashboardPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isWizardOpen, setIsWizardOpen] = useState(false);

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
                return 'Course deleted successfully.';
            },
            error: 'Failed to delete course.',
        });
    };

    // --- FIX STARTS HERE: New handler for successful creation ---
    const handleCourseCreated = (newCourse: Course) => {
        // Add the new course to the beginning of the list
        setCourses(prevCourses => [newCourse, ...prevCourses]);
        setIsWizardOpen(false); // Also close the wizard
    };
    // --- FIX ENDS HERE ---

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Header Section */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Learning</h1>
                    <p className="text-muted-foreground">Manage your courses and track your progress.</p>
                </div>
                <Button onClick={() => setIsWizardOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create New Course
                </Button>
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
                    <p className="text-muted-foreground mb-4">Get started by creating your first AI-powered course.</p>
                    <Button variant="secondary" onClick={() => setIsWizardOpen(true)}>Create Course</Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((course: Course) => (
                        <CourseCard key={course.id} course={course} onDelete={handleDeleteCourse} />
                    ))}
                </div>
            )}

            {/* Wizard Modal */}
            <CreateCourseWizard
                isOpen={isWizardOpen}
                onOpenChange={setIsWizardOpen}
                // --- FIX: Pass the new handler to the wizard ---
                onCourseCreated={handleCourseCreated}
            />
        </div>
    );
}