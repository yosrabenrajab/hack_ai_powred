import { useEffect, useRef } from 'react';
import type { Course } from '../types/course';
import CourseService from '../services/CourseService';

export function useCoursePolling(
    courses: Course[], 
    setCourses: React.Dispatch<React.SetStateAction<Course[]>>
) {
    const pollingIntervalRef = useRef<number | null>(null);

    useEffect(() => {
        const coursesToPoll = courses.filter(
            c => c.status === 'generating_units' || c.status === 'generating_lessons'
        );

        const stopPolling = () => {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
                console.log("Polling stopped.");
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
                    const index = newCourses.findIndex(c => c.id === updatedCourse.id);

                    if (index !== -1 && newCourses[index].status !== updatedCourse.status) {
                        console.log(`Course ${updatedCourse.id} status changed to ${updatedCourse.status}`);
                        newCourses[index] = updatedCourse;
                        hasChanges = true;
                    }
                } catch (error) {
                    console.error(`Failed to poll course ${courseToPoll.id}`, error);
                    // Decide if you want to stop polling on error or just continue
                }
            }

            if (hasChanges) {
                setCourses(newCourses);
            }
        };

        // Start or stop polling based on the current list of courses
        if (coursesToPoll.length > 0 && pollingIntervalRef.current === null) {
            console.log("Starting polling...");
            pollingIntervalRef.current = setInterval(poll, 5000); // 5 seconds
        } else if (coursesToPoll.length === 0) {
            stopPolling();
        }

        // Cleanup function for when the component unmounts or dependencies change
        return () => stopPolling();

    }, [courses, setCourses]);
}