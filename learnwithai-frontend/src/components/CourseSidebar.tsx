import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Button } from './ui/button';
import type { Course } from '../types/course';
import { BookText, PanelLeftClose } from 'lucide-react';

interface CourseSidebarProps {
  course: Course;
  selectedLessonId: string | null;
  onLessonSelect: (lessonId: string) => void;
  onToggle: () => void;
}

export function CourseSidebar({ course, selectedLessonId, onLessonSelect, onToggle }: CourseSidebarProps) {
  const defaultOpenUnit = course.units.find(unit =>
    unit.lessons.some(lesson => lesson.id === selectedLessonId)
  )?.id;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b flex items-center justify-between bg-card sticky top-0 z-10">
        <h2 className="font-semibold text-lg truncate pr-2" title={course.title}>
          {course.title}
        </h2>
        <Button variant="ghost" size="icon" onClick={onToggle} title="Collapse Sidebar">
          <PanelLeftClose className="h-5 w-5" />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <Accordion type="single" collapsible defaultValue={defaultOpenUnit} className="w-full">
          {course.units.map((unit, index) => (
            <AccordionItem value={unit.id} key={unit.id}>
              <AccordionTrigger /* ... */ >
                <span className="font-semibold">Module {index + 1}:</span> {unit.title}
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-1 pr-2">
                  {unit.lessons.map((lesson) => (
                    // --- FIX: Use onClick to call the callback function ---
                    <Button
                      key={lesson.id}
                      variant={selectedLessonId === lesson.id ? 'secondary' : 'ghost'}
                      className="w-full justify-start h-auto py-2 px-2"
                      onClick={() => onLessonSelect(lesson.id)}
                    >
                      <BookText className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="flex-1 text-left whitespace-normal text-sm">{lesson.title}</span>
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