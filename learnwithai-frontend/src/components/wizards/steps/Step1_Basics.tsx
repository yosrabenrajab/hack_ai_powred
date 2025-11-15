import { useFormContext } from 'react-hook-form';
import { Input } from '../../ui/input';
import { Textarea } from '../../ui/textarea';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '../../ui/form';

export function Step1_Basics() {
    const { control } = useFormContext(); // Access the form from the parent

    return (
        <div className="space-y-6">
            <FormField
                control={control}
                name="title"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Course Title</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., Introduction to React" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={control}
                name="description"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Course Description</FormLabel>
                        <FormControl>
                            <Textarea placeholder="What is this course about?" className="min-h-[100px]" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
    );
}
