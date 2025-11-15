import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Button } from './ui/button';
import type { Course } from '../types/course';
import { BookText } from 'lucide-react';

interface CourseSidebarProps {
  course: Course;
  selectedLessonId: string | null;
  onLessonSelect: (lessonId: string) => void;
}

export function CourseSidebar({ course, selectedLessonId, onLessonSelect }: CourseSidebarProps) {
  // Determine the default open accordion items.
  // We want to open the unit that contains the currently selected lesson.
  const defaultOpenUnit = course.units.find(unit => 
    unit.lessons.some(lesson => lesson.id === selectedLessonId)
  )?.id;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="text-xl font-bold tracking-tight line-clamp-2">{course.title}</h2>
        <p className="text-sm text-muted-foreground mt-1">Course Navigation</p>
      </div>
      <div className="flex-1 overflow-y-auto">
        <Accordion type="single" collapsible defaultValue={defaultOpenUnit} className="w-full">
          {course.units.map((unit, index) => (
            <AccordionItem value={unit.id} key={unit.id}>
              <AccordionTrigger className="px-4 text-left">
                <span className="font-semibold">Module {index + 1}:</span> {unit.title}
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-1 pr-2">
                  {unit.lessons.map((lesson) => (
                    <Button
                      key={lesson.id}
                      variant={selectedLessonId === lesson.id ? 'secondary' : 'ghost'}
                      className="w-full justify-start h-auto py-2 px-2"
                      onClick={() => onLessonSelect(lesson.id)}
                    >
                      <BookText className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="flex-1 text-left whitespace-normal text-sm">{lesson.title}</span>
                      {/* Placeholder for completion status */}
                      {/* <CheckCircle2 className="w-4 h-4 ml-2 text-green-500" /> */}
                    </Button>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}