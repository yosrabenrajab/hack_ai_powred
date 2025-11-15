import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import type { CreateCoursePayload } from '../../../types/course';

interface Step5ReviewProps {
    formData: CreateCoursePayload;
}

export function Step5_Review({ formData }: Step5ReviewProps) {

    const formatDifficulty = (difficulty: string | undefined) => {
        if (!difficulty) return 'Not specified';
        return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold mb-2">Review Your Course</h2>
                <p className="text-muted-foreground">
                    Please review all the information below before creating your course. You can go back to any step to make changes.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <h4 className="font-medium text-sm text-muted-foreground">Title</h4>
                        <p className="text-base">{formData.title || 'Not specified'}</p>
                    </div>
                    {formData.description && (
                        <div>
                            <h4 className="font-medium text-sm text-muted-foreground">Description</h4>
                            <p className="text-base">{formData.description}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Target Audience</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {formData.target_audience && (
                        <div>
                            <h4 className="font-medium text-sm text-muted-foreground">Target Audience</h4>
                            <p className="text-base">{formData.target_audience}</p>
                        </div>
                    )}
                    <div>
                        <h4 className="font-medium text-sm text-muted-foreground">Difficulty Level</h4>
                        <Badge variant="secondary">
                            {formatDifficulty(formData.difficulty)}
                        </Badge>
                    </div>
                    {(formData.learner_context?.current_state || formData.learner_context?.desired_state) && (
                        <div>
                            <h4 className="font-medium text-sm text-muted-foreground mb-2">Learner Journey</h4>
                            {formData.learner_context?.current_state && (
                                <div className="mb-2">
                                    <span className="text-sm font-medium">From: </span>
                                    <span className="text-sm">{formData.learner_context.current_state}</span>
                                </div>
                            )}
                            {formData.learner_context?.desired_state && (
                                <div>
                                    <span className="text-sm font-medium">To: </span>
                                    <span className="text-sm">{formData.learner_context.desired_state}</span>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Course Content</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {formData.objectives && formData.objectives.length > 0 && (
                        <div>
                            <h4 className="font-medium text-sm text-muted-foreground mb-2">Learning Objectives</h4>
                            <ul className="list-disc list-inside space-y-1">
                                {formData.objectives.map((objective, index) => (
                                    <li key={index} className="text-sm">{objective}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {formData.assets && formData.assets.length > 0 && (
                        <div>
                            <h4 className="font-medium text-sm text-muted-foreground mb-2">Selected Assets</h4>
                            <div className="flex flex-wrap gap-2">
                                {formData.assets.map((_asset: any, index: number) => (
                                    <Badge key={index} variant="outline">
                                        Asset {index + 1}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Additional Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {formData.restrictions && (
                        <div>
                            <h4 className="font-medium text-sm text-muted-foreground mb-2">Restrictions</h4>
                            <div className="space-y-2">
                                {formData.restrictions.banned_tech && formData.restrictions.banned_tech.length > 0 && (
                                    <div>
                                        <span className="text-sm font-medium">Banned Technologies: </span>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {formData.restrictions.banned_tech.map((tech: string, index: number) => (
                                                <Badge key={index} variant="secondary">
                                                    {tech}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {formData.restrictions.excluded_topics && formData.restrictions.excluded_topics.length > 0 && (
                                    <div>
                                        <span className="text-sm font-medium">Excluded Topics: </span>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {formData.restrictions.excluded_topics.map((topic: string, index: number) => (
                                                <Badge key={index} variant="secondary">
                                                    {topic}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {formData.restrictions.banned_styles && formData.restrictions.banned_styles.length > 0 && (
                                    <div>
                                        <span className="text-sm font-medium">Banned Styles: </span>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {formData.restrictions.banned_styles.map((style: string, index: number) => (
                                                <Badge key={index} variant="secondary">
                                                    {style}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {formData.user_notes && (
                        <div>
                            <h4 className="font-medium text-sm text-muted-foreground">Additional Notes</h4>
                            <p className="text-sm whitespace-pre-wrap">{formData.user_notes}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Ready to Create Your Course?</h4>
                <p className="text-sm text-blue-800">
                    Once you click "Create Course", our AI will analyze all this information and generate a personalized learning experience tailored to your specifications.
                </p>
            </div>
        </div>
    );
}
