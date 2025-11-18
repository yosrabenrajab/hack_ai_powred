import { useState, useEffect, useCallback, useRef } from 'react';
import type { Course } from '@/types/course';
import CourseService from '@/services/CourseService';

interface UseCourseReturn {
    course: Course | null;
    isLoading: boolean;
    error: string | null;
    refetch: () => void;
}

export function useCourse(courseId: string | undefined): UseCourseReturn {
    const [course, setCourse] = useState<Course | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // نستخدم ref لتتبع حالة التدمير (unmount) لمنع تحديث الحالة بعد الخروج من الصفحة
    const isMounted = useRef(true);

    const fetchCourse = useCallback(async (silent = false) => {
        if (!courseId) return;
        
        if (!silent) setIsLoading(true);

        try {
            const data = await CourseService.getCourseById(courseId);
            if (isMounted.current) {
                setCourse(data);
                setError(null);
            }
        } catch (err) {
            console.error("useCourse fetch error:", err);
            if (isMounted.current && !silent) {
                setError("Failed to load data");
            }
        } finally {
            if (isMounted.current && !silent) setIsLoading(false);
        }
    }, [courseId]);

    // التحديث الأولي
    useEffect(() => {
        isMounted.current = true;
        fetchCourse();
        return () => { isMounted.current = false; };
    }, [fetchCourse]);

    // منطق الـ Polling باستخدام setTimeout التكراري (أفضل من setInterval للطلبات الشبكية)
    useEffect(() => {
        let timerId: ReturnType<typeof setTimeout>;

        const poll = async () => {
            // 1. تحديد هل نحتاج للتحديث؟
            const isCourseGenerating = course?.status === 'generating_units' || course?.status === 'generating_lessons';
            const isAnyLessonGenerating = course?.units.some(unit => 
                unit.lessons.some(lesson => lesson.content_status === 'generating')
            );

            if (isCourseGenerating || isAnyLessonGenerating) {
                // console.log("Polling...");
                // جلب صامت (لا يظهر لودينج)
                await fetchCourse(true); 
                
                // جدولة الطلب القادم فقط بعد انتهاء الحالي (يمنع تراكم الطلبات)
                if (isMounted.current) {
                    timerId = setTimeout(poll, 3000); // كل 3 ثواني
                }
            }
        };

        // بدء الـ polling إذا لزم الأمر
        if (course) {
            poll();
        }

        return () => clearTimeout(timerId);
    }, [course, fetchCourse]); // يعيد تشغيل المنطق كلما تغيرت حالة الكورس

    return { course, isLoading, error, refetch: () => fetchCourse(false) };
}