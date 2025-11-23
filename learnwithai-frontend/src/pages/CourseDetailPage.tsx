import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, ArrowLeft, Wand2, PanelLeftOpen } from 'lucide-react';
import { toast } from 'sonner';

import { useCourse } from '@/hooks/useCourse';
import CourseService from '../services/CourseService';
import { CourseSidebar } from '../components/CourseSidebar';
import { Button } from '../components/ui/button';
import { LessonContentRenderer } from '../components/LessonContentRenderer';
// --- NEW IMPORTS ---
import { ChatWidget } from '../components/chat/ChatWidget';
import { LessonFeedback } from '../components/lesson/LessonFeedback';

export default function CourseDetailPage() {
    const { courseId, lessonId } = useParams<{ courseId: string; lessonId?: string }>();
    const navigate = useNavigate();

    // 1. نستخرج refetch من الخطاف
    const { course, isLoading, error, refetch } = useCourse(courseId);

    // استخدام ref لتخزين refetch لتجنب إعادة تشغيل useEffect عند تغيير المرجع
    const refetchRef = useRef(refetch);
    useEffect(() => {
        refetchRef.current = refetch;
    }, [refetch]);

    const [generationAttempts, setGenerationAttempts] = useState<Set<string>>(new Set());
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const selectedLesson = useMemo(() => {
        if (!course || !lessonId) return null;
        return course.units?.flatMap(u => u.lessons).find(l => l.id === lessonId) || null;
    }, [course, lessonId]);

    useEffect(() => {
        if (!isLoading && course && !lessonId) {
            const firstLesson = course.units?.[0]?.lessons?.[0];
            if (firstLesson) {
                navigate(`/courses/${courseId}/lessons/${firstLesson.id}`, { replace: true });
            }
        }
    }, [isLoading, course, lessonId, courseId, navigate]);

    // --- FIX: Trigger Refetch after Generation Request ---
    useEffect(() => {
        // التحقق من أن الدرس موجود ولم يتم طلب توليده مسبقاً في هذه الجلسة
        if (selectedLesson && !generationAttempts.has(selectedLesson.id)) {

            // التحقق من أن المحتوى غير موجود فعلياً
            const hasContent = selectedLesson.content?.components && selectedLesson.content.components.length > 0;

            // التحقق من الحالة القادمة من السيرفر
            const isServerGenerating = selectedLesson.content_status === 'generating';
            const isServerCompleted = selectedLesson.content_status === 'completed';

            if (!hasContent && !isServerGenerating && !isServerCompleted) {
                console.log(`🚀 Starting generation for: ${selectedLesson.title}`);
                setGenerationAttempts(prev => new Set(prev).add(selectedLesson.id));

                // نستخدم دالة async داخلية للتحكم في التتابع
                const startGeneration = async () => {
                    try {
                        await CourseService.generateLessonContent(selectedLesson.id);
                        toast.info("Content generation started...");

                        // 🔥 المفتاح السحري: اجبار الواجهة على جلب الحالة الجديدة "generating"
                        // هذا سيوقظ خطاف useCourse ليبدأ الـ Polling
                        setTimeout(() => refetchRef.current(), 1000);

                    } catch (err: any) {
                        console.error("Generation failed:", err);
                        toast.error(err.response?.data?.status || "Failed to start generation");
                        // في حالة الفشل، نحذف المحاولة للسماح بإعادة المحاولة لاحقاً إذا لزم الأمر
                        setGenerationAttempts(prev => {
                            const newSet = new Set(prev);
                            newSet.delete(selectedLesson.id);
                            return newSet;
                        });
                    }
                };

                startGeneration();
            }
        }
    }, [selectedLesson, generationAttempts]); // أزلنا refetch من المصفوفة لتجنب الحلقة اللانهائية

    const handleLessonSelect = (newLessonId: string) => {
        if (newLessonId !== lessonId) {
            navigate(`/courses/${courseId}/lessons/${newLessonId}`);
        }
    };

    // UI Rendering Conditions
    // الحالة "Generating" تظهر إذا:
    // 1. السيرفر يقول إنها generating
    // 2. أو إذا كنا طلبنا التوليد محلياً وما زلنا ننتظر التحديث (generationAttempts has id) والمحتوى فارغ
    const isLessonGenerating =
        (selectedLesson?.content_status === 'generating') ||
        (selectedLesson && generationAttempts.has(selectedLesson.id) && !selectedLesson.content?.components?.length);

    // Helper to check if content is fully loaded/ready for interaction
    const isContentReady = selectedLesson?.content_status === 'completed' ||
        (selectedLesson?.content?.components && selectedLesson.content.components.length > 0);

    if (isLoading || (!lessonId && course)) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="flex flex-col justify-center items-center h-screen text-destructive">
                <AlertCircle className="h-12 w-12 mb-4" />
                <h2 className="text-2xl font-semibold">Error</h2>
                <p>{error || "Course could not be found."}</p>
                <Button variant="outline" onClick={() => navigate('/dashboard')} className="mt-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </Button>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-background overflow-hidden">
            {/* --- Chat Widget Added Here (Global to the page) --- */}
            {selectedLesson && <ChatWidget lessonId={selectedLesson.id} />}

            <aside
                className={`${isSidebarOpen ? 'w-1/4 min-w-[300px] max-w-[400px]' : 'w-0'} border-r flex flex-col bg-card transition-all duration-300 ease-in-out overflow-hidden`}
            >
                <CourseSidebar
                    course={course}
                    selectedLessonId={lessonId || null}
                    onLessonSelect={handleLessonSelect}
                    onToggle={() => setIsSidebarOpen(false)}
                />
            </aside>
            <main className="flex-1 overflow-y-auto p-8 relative" dir={course.language === 'ar' ? 'rtl' : 'ltr'}>
                {!isSidebarOpen && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 left-4 z-20 ltr:left-4 rtl:right-4"
                        onClick={() => setIsSidebarOpen(true)}
                        title="Expand Sidebar"
                    >
                        <PanelLeftOpen className="h-5 w-5" />
                    </Button>
                )}
                {selectedLesson ? (
                    <div className="max-w-4xl mx-auto pb-24"> {/* Added padding-bottom for chat widget space */}
                        <div className="mb-8 border-b pb-4">
                            <h1 className="text-3xl font-bold mb-2">{selectedLesson.title}</h1>
                            <p className="text-muted-foreground text-lg">{selectedLesson.description}</p>
                        </div>

                        {isLessonGenerating && (!selectedLesson.content?.components || selectedLesson.content.components.length === 0) ? (
                            <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-xl bg-muted/30 animate-in fade-in duration-500">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
                                    <Wand2 className="h-16 w-16 text-primary relative z-10 animate-bounce" />
                                </div>
                                <p className="mt-6 text-xl font-semibold text-foreground">Generating content...</p>
                                <p className="mt-2 text-sm text-muted-foreground">This could take a minute or two.</p>
                            </div>
                        ) : (
                            <>
                                {/* Render Content */}
                                <LessonContentRenderer
                                    components={selectedLesson.content?.components || []}
                                    lessonId={selectedLesson.id}
                                    onContentUpdate={() => refetch()}
                                />

                                {isLessonGenerating && (
                                    <div className="mt-8 flex items-center justify-center p-4 bg-muted/50 rounded-lg border-2 border-dashed animate-pulse">
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
                                        <span className="text-sm text-muted-foreground font-medium">Generating more content...</span>
                                    </div>
                                )}

                                {/* --- Lesson Feedback Added Here --- */}
                                {isContentReady && !isLessonGenerating && (
                                    <div className="mt-12 pt-8 border-t">
                                        <LessonFeedback lessonId={selectedLesson.id} />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <div className="bg-muted p-6 rounded-full mb-4">
                            <Wand2 className="h-12 w-12 text-muted-foreground" />
                        </div>
                        <h1 className="text-3xl font-bold mb-2">Welcome to {course.title}</h1>
                        <p className="text-muted-foreground mb-8 max-w-md">
                            Select a lesson from the sidebar to start learning.
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}