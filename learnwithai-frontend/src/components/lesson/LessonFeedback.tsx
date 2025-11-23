import React, { useState } from 'react';
import { StarRating } from '../common/StarRating';
import ReviewService from '../../services/ReviewService';
import { toast } from 'sonner';
import { CheckCircle2 } from 'lucide-react';

interface LessonFeedbackProps {
    lessonId: string;
}

export const LessonFeedback: React.FC<LessonFeedbackProps> = ({ lessonId }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (rating === 0) {
            toast.error('Please select a rating');
            return;
        }

        setIsSubmitting(true);
        try {
            await ReviewService.submitReview({
                lesson_id: lessonId,
                rating,
                comment,
            });

            setSubmitted(true);
            toast.success('Thank you for your feedback!');
        } catch (error) {
            console.error('Error submitting review:', error);
            toast.error('Failed to submit feedback. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="my-12 p-8 rounded-xl border-2 border-green-500 bg-green-50 dark:bg-green-950/20 text-center animate-in fade-in slide-in-from-bottom-4 duration-300">
                <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-600 dark:text-green-400" />
                <h3 className="text-2xl font-bold text-green-900 dark:text-green-100 mb-2">
                    Thank You!
                </h3>
                <p className="text-green-700 dark:text-green-300">
                    Your feedback helps us improve future lessons for you.
                </p>
            </div>
        );
    }

    return (
        <div className="my-12 p-8 rounded-xl border-2 border-primary/20 bg-card shadow-sm">
            <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-foreground mb-2">📊 How was this lesson?</h3>
                <p className="text-muted-foreground">
                    Your feedback helps us personalize future content for you
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Star Rating */}
                <div className="flex flex-col items-center gap-3">
                    <StarRating value={rating} onChange={setRating} disabled={isSubmitting} />
                    {rating > 0 && (
                        <p className="text-sm text-muted-foreground">
                            {rating === 1 && 'Poor'}
                            {rating === 2 && 'Fair'}
                            {rating === 3 && 'Good'}
                            {rating === 4 && 'Very Good'}
                            {rating === 5 && 'Excellent'}
                        </p>
                    )}
                </div>

                {/* Comment Textarea */}
                <div>
                    <label
                        htmlFor="feedback-comment"
                        className="block text-sm font-medium text-foreground mb-2"
                    >
                        What did you like or dislike about this lesson?
                    </label>
                    <textarea
                        id="feedback-comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your thoughts... (optional)"
                        className="w-full min-h-[100px] p-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-y"
                        disabled={isSubmitting}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                        Tip: Mention specific preferences (e.g., "too many examples", "prefer simpler
                        language") to help us tailor future lessons
                    </p>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={rating === 0 || isSubmitting}
                    className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
            </form>
        </div>
    );
};
