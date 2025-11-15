import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { toast } from 'sonner';

import { fullCourseSchema, step1Schema, step2Schema, step3Schema, step4Schema } from './steps/schemas';
import { Step1_Basics } from './steps/Step1_Basics';
import { Step2_Audience } from './steps/Step2_Audience';
import { Step3_Content } from './steps/Step3_Content';
import { Step4_Advanced } from './steps/Step4_Advanced';
import { Step5_Review } from './steps/Step5_Review';
import CourseService from '../../services/CourseService';
import type { CreateCoursePayload } from '../../types/course';

// The full form data structure used internally by react-hook-form
type FormSchemaData = z.infer<typeof fullCourseSchema>;

// ... (imports)
import type { Course } from '../../types/course'; // Make sure Course type is imported

interface CreateCourseWizardProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    // --- FIX: Update the signature to accept the new course object ---
    onCourseCreated: (newCourse: Course) => void;
}

const initialState: FormSchemaData = {
    title: '',
    description: '',
    target_audience: '',
    learner_context: { current_state: '', desired_state: '' },
    restrictions: { banned_tech: [], excluded_topics: [], banned_styles: [] },
    difficulty: '',
    user_notes: '',
    objectives: [], // Internally, this is { value: string }[]
    assets: [],
};

// --- FIX 2: Create a data transformation function ---
const transformDataForSubmission = (data: FormSchemaData): CreateCoursePayload => {
    return {
        ...data,
        // Convert array of objects to array of strings
        objectives: data.objectives ? data.objectives.map(obj => obj.value) : [],
        // We can add transformations for other fields here if needed
    };
};

export function CreateCourseWizard({ isOpen, onOpenChange, onCourseCreated }: CreateCourseWizardProps) {
    const [step, setStep] = useState(1);
    const [reviewData, setReviewData] = useState<CreateCoursePayload | null>(null);

    const methods = useForm<FormSchemaData>({
        resolver: zodResolver(fullCourseSchema),
        defaultValues: initialState,
        mode: 'onChange',
    });

    const handleClose = (open: boolean) => {
        if (!open) {
            setStep(1);
            methods.reset(initialState);
            setReviewData(null);
        }
        onOpenChange(open);
    };

    const handleNext = async () => {
        const schemas = [step1Schema, step2Schema, step3Schema, step4Schema];
        const schemaForStep = schemas[step - 1];

        const fieldsToValidate = Object.keys(schemaForStep.shape);
        const isValid = await methods.trigger(fieldsToValidate as any, { shouldFocus: true });

        if (isValid) {
            if (step === 4) { // Moving to the final review step
                const currentValues = methods.getValues();
                setReviewData(transformDataForSubmission(currentValues));
            }
            setStep(s => s + 1);
        }
    };

    const handlePrev = () => {
        setStep(s => s - 1);
    };

    const onFinalSubmit = (data: FormSchemaData) => {
        console.log("Submitting raw form data:", data);
        const payload = transformDataForSubmission(data);
        console.log("Transformed payload for API:", payload);

        toast.promise(CourseService.createCourse(payload), {
            loading: 'Creating your course...',
            success: (newCourse) => { // The service returns the new course object
                // --- FIX: Call the callback with the new course data ---
                onCourseCreated(newCourse);
                // We no longer need to call handleClose here, as handleCourseCreated will do it
                return `Course "${newCourse.title}" created successfully!`;
            },
            error: 'Failed to create course. Please try again.',
        });
    };

    const renderStepContent = () => {
        if (step === 5 && reviewData) {
            return <Step5_Review formData={reviewData} />;
        }
        const steps = [<Step1_Basics />, <Step2_Audience />, <Step3_Content />, <Step4_Advanced />];
        return steps[step - 1] || null;
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-2xl">
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onFinalSubmit)}>
                        {/* --- FIX 3: Re-add DialogHeader and Title --- */}
                        <DialogHeader>
                            <DialogTitle>Create a New AI-Powered Course</DialogTitle>
                            <div className="text-sm text-muted-foreground pt-1">
                                Step {step} of 5
                            </div>
                        </DialogHeader>
                        <Progress value={(step / 5) * 100} className="w-full my-4" />
                        <div className="min-h-[300px]">{renderStepContent()}</div>
                        <DialogFooter className="flex justify-between w-full pt-4">
                            {step > 1 ? (
                                <Button type="button" variant="outline" onClick={handlePrev}>Previous</Button>
                            ) : <div />}

                            {step < 5 ? (
                                <Button type="button" onClick={handleNext}>Next</Button>
                            ) : (
                                <Button type="submit">Create Course</Button>
                            )}
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}