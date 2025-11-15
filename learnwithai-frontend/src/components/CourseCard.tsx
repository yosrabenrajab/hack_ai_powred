import type { Course } from '../types/course';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { BookOpen, Target, User, Loader2, Trash2, Clock } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { useNavigate } from 'react-router-dom';

interface CourseCardProps {
  course: Course;
  onDelete: (courseId: string) => void;
}


export function CourseCard({ course, onDelete }: CourseCardProps) {
  const navigate = useNavigate();
  // Helper to choose badge color based on difficulty
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500/10 text-green-500 hover:bg-green-500/20';
      case 'intermediate': return 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20';
      case 'advanced': return 'bg-orange-500/10 text-orange-500 hover:bg-orange-500/20';
      case 'expert': return 'bg-red-500/10 text-red-500 hover:bg-red-500/20';
      default: return 'bg-gray-500/10 text-gray-500';
    }
  };

  // FIX: Redefine what is considered "generating"
  const isGenerating = course.status === 'generating_units' || course.status === 'generating_lessons';
  const isPending = course.status === 'pending';
  const isFailed = course.status === 'failed';
  const isCompleted = course.status === 'completed';

  // console.log("course.status of course", course.id, ":", course.status);

  const getStatusBadge = () => {
    switch (course.status) {
      // FIX: Handle "pending" state differently
      case 'pending':
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1.5" />Pending</Badge>;
      case 'generating_units':
        return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-500"><Loader2 className="w-3 h-3 mr-1.5 animate-spin" />Generating Units</Badge>;
      case 'generating_lessons':
        return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-500"><Loader2 className="w-3 h-3 mr-1.5 animate-spin" />Generating Lessons</Badge>;
      case 'failed':
        return <Badge variant="destructive">Generation Failed</Badge>;
      default: // This covers 'completed' and any other status
        return null;
    }
  };

  const handleCardClick = () => {
    if (isCompleted) {
      console.log(`Navigating to course: ${course.id}`);
      navigate(`/courses/${course.id}`);
    } else {
      console.log("Navigation prevented. Course not completed.");
    }
  };


  return (
    <Card className={`flex flex-col h-full hover:shadow-md transition-shadow duration-200 ${isGenerating ? 'opacity-75' : ''}`}>
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-xl line-clamp-2">{course.title}</CardTitle>
          <div className="flex items-center gap-2">
            {course.difficulty && (
              <Badge variant="secondary" className={getDifficultyColor(course.difficulty)}>
                {course.difficulty}
              </Badge>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isGenerating}>
                  <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete the "{course.title}" course and all its content. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDelete(course.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        <div className="text-sm text-muted-foreground flex items-center gap-1">
          <User className="w-3 h-3" />
          <span>{course.owner_username}</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          {getStatusBadge()}
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
          {course.description || "No description provided."}
        </p>

        {course.target_audience && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
            <Target className="w-3 h-3" />
            <span className="line-clamp-1">Target: {course.target_audience}</span>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
          <BookOpen className="w-3 h-3" />
          <span>{course.units.length} Units</span>
        </div>
      </CardContent>

      <CardFooter>
        {/* --- FIX STARTS HERE: Corrected button logic --- */}
        <Button onClick={handleCardClick} disabled={isGenerating || isPending || isFailed}>
          {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isGenerating ? 'Generating...' : isPending ? 'Pending...' : isFailed ? 'Failed...' : 'Continue Learning'}
        </Button>
      </CardFooter>
    </Card>
  );
}