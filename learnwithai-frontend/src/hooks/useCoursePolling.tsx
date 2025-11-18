import { useEffect, useRef } from 'react';
import type { Course } from '../types/course';
import CourseService from '../services/CourseService';

export function useCoursePolling(
    courses: Course[],
    setCourses: React.Dispatch<React.SetStateAction<Course[]>>
) {
    const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        // --- FIX: Add 'pending' to the polling conditions ---
        // الدورة التي في حالة 'pending' تعني أنها تنتظر بدء المعالجة، لذا يجب مراقبتها أيضاً
        const coursesToPoll = courses.filter(
            c => c.status === 'generating_units' ||
                c.status === 'generating_lessons' ||
                c.status === 'pending'
        );

        const stopPolling = () => {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
                // console.log("Polling stopped.");
            }
        };

        const poll = async () => {
            if (coursesToPoll.length === 0) {
                stopPolling();
                return;
            }

            // console.log(`Polling status for ${coursesToPoll.length} course(s).`);
            let hasChanges = false;

            // Create a copy of the courses to update
            const newCourses = [...courses];

            for (const courseToPoll of coursesToPoll) {
                try {
                    const updatedCourse = await CourseService.getCourseById(courseToPoll.id);

                    // نجد الدورة في القائمة الحالية
                    const index = newCourses.findIndex(c => c.id === updatedCourse.id);

                    if (index !== -1) {
                        // التحقق مما إذا كانت الحالة قد تغيرت فعلياً لتجنب التحديثات غير الضرورية
                        if (newCourses[index].status !== updatedCourse.status) {
                            console.log(`Course ${updatedCourse.id} status changed: ${newCourses[index].status} -> ${updatedCourse.status}`);
                            newCourses[index] = updatedCourse;
                            hasChanges = true;
                        }
                    }
                } catch (error) {
                    console.error(`Failed to poll course ${courseToPoll.id}`, error);
                }
            }

            if (hasChanges) {
                setCourses(newCourses);
            }
        };

        // Start or stop polling based on the current list of courses
        if (coursesToPoll.length > 0 && pollingIntervalRef.current === null) {
            // console.log("Starting polling...");
            pollingIntervalRef.current = setInterval(poll, 3000); // كل 3 ثواني لاستجابة أسرع
        } else if (coursesToPoll.length === 0) {
            stopPolling();
        }

        // Cleanup function
        return () => stopPolling();

    }, [courses, setCourses]);
}