import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; // Import useNavigate
import type { Course } from '../types/course';
import CourseService from '../services/CourseService';
import { Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { CourseSidebar } from '../components/CourseSidebar';
import { Button } from '../components/ui/button';

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate(); // For the back button
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) {
      setError("Course ID is missing from URL.");
      setIsLoading(false);
      return;
    }

    const fetchCourse = async () => {
      try {
        setIsLoading(true);
        const data = await CourseService.getCourseById(courseId);
        console.log("Fetched course data:", data); // LOGGING: Check if data is correct
        setCourse(data);

        // Automatically select the first lesson if available
        if (data.units && data.units.length > 0 && data.units[0].lessons.length > 0) {
          console.log("Auto-selecting first lesson:", data.units[0].lessons[0].id); // LOGGING
          setSelectedLessonId(data.units[0].lessons[0].id);
        } else {
          console.log("No lessons to auto-select."); // LOGGING
        }
        setError(null);
      } catch (err) {
        console.error("Error fetching course:", err);
        setError('Failed to load course details. The course may not exist or an error occurred.');
        toast.error('Failed to load course');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  const selectedLesson = useMemo(() => {
    if (!course || !selectedLessonId) return null;
    for (const unit of course.units) {
      const lesson = unit.lessons.find(l => l.id === selectedLessonId);
      if (lesson) return lesson;
    }
    return null;
  }, [course, selectedLessonId]);

  if (isLoading) {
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

  // --- THIS IS THE CRITICAL PART ---
  // We are now sure that `course` is not null.
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar Area */}
      <aside className="w-1/4 min-w-[300px] max-w-[400px] border-r flex flex-col">
        {/* The sidebar is now guaranteed to receive a valid course object */}
        <CourseSidebar 
          course={course} 
          selectedLessonId={selectedLessonId}
          onLessonSelect={setSelectedLessonId}
        />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8">
        {selectedLesson ? (
          <div>
            <h1 className="text-3xl font-bold">{selectedLesson.title}</h1>
            <p className="text-muted-foreground mt-4">{selectedLesson.description}</p>
            {/* We will render the full lesson content here later */}
          </div>
        ) : (
          <div>
            <h1 className="text-3xl font-bold">Welcome to {course.title}</h1>
            <p className="text-muted-foreground mt-2">
              {course.units.length > 0 ? 'Select a lesson from the left to get started.' : 'This course has no content yet.'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}