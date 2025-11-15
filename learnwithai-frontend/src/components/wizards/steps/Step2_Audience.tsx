import { useFormContext } from 'react-hook-form';
import { Input } from '../../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '../../ui/form';

export function Step2_Audience() {
    const { control } = useFormContext();

    return (
        <div className="space-y-6">
            <FormField
                control={control}
                name="target_audience"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Target Audience</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., Junior Web Developers" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                control={control}
                name="difficulty"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Difficulty Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a difficulty" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="beginner">Beginner</SelectItem>
                                <SelectItem value="intermediate">Intermediate</SelectItem>
                                <SelectItem value="advanced">Advanced</SelectItem>
                                <SelectItem value="expert">Expert</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <div className="space-y-4">
                <h3 className="text-lg font-medium">Learner Context</h3>

                <FormField
                    control={control}
                    name="learner_context.current_state"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Current State</FormLabel>
                            <FormControl>
                                <Input
                                    placeholder="What do learners currently know?"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={control}
                    name="learner_context.desired_state"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Desired State</FormLabel>
                            <FormControl>
                                <Input
                                    placeholder="What should learners be able to do after?"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
        </div>
    );
}
