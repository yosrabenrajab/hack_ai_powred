import { useFormContext, useFieldArray } from 'react-hook-form';
import { Input } from '../../ui/input';
import { Textarea } from '../../ui/textarea';
import { Button } from '../../ui/button';
import { FormField, FormItem, FormControl, FormMessage } from '../../ui/form';
import { Plus, X } from 'lucide-react';

export function Step4_Advanced() {
    const { control } = useFormContext();

    const { fields: bannedTech, append: appendBannedTech, remove: removeBannedTech } = useFieldArray({
        control,
        name: "restrictions.banned_tech"
    });

    const { fields: excludedTopics, append: appendExcludedTopic, remove: removeExcludedTopic } = useFieldArray({
        control,
        name: "restrictions.excluded_topics"
    });

    const { fields: bannedStyles, append: appendBannedStyle, remove: removeBannedStyle } = useFieldArray({
        control,
        name: "restrictions.banned_styles"
    });

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium mb-4">Course Restrictions</h3>

                <div className="space-y-4">
                    <div>
                        <h4 className="font-medium mb-2">Banned Technologies</h4>
                        <div className="space-y-2">
                            {bannedTech.map((field, index) => (
                                <div key={field.id} className="flex gap-2">
                                    <FormField
                                        control={control}
                                        name={`restrictions.banned_tech.${index}`}
                                        render={({ field }) => (
                                            <FormItem className="flex-1">
                                                <FormControl>
                                                    <Input placeholder="e.g., jQuery" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => removeBannedTech(index)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => appendBannedTech("")}
                                size="sm"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Technology
                            </Button>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-medium mb-2">Excluded Topics</h4>
                        <div className="space-y-2">
                            {excludedTopics.map((field, index) => (
                                <div key={field.id} className="flex gap-2">
                                    <FormField
                                        control={control}
                                        name={`restrictions.excluded_topics.${index}`}
                                        render={({ field }) => (
                                            <FormItem className="flex-1">
                                                <FormControl>
                                                    <Input placeholder="e.g., Advanced calculus" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => removeExcludedTopic(index)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => appendExcludedTopic("")}
                                size="sm"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Topic
                            </Button>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-medium mb-2">Banned Styles</h4>
                        <div className="space-y-2">
                            {bannedStyles.map((field, index) => (
                                <div key={field.id} className="flex gap-2">
                                    <FormField
                                        control={control}
                                        name={`restrictions.banned_styles.${index}`}
                                        render={({ field }) => (
                                            <FormItem className="flex-1">
                                                <FormControl>
                                                    <Input placeholder="e.g., Lecture-style" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => removeBannedStyle(index)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => appendBannedStyle("")}
                                size="sm"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Style
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-medium mb-4">Additional Notes</h3>
                <FormField
                    control={control}
                    name="user_notes"
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Textarea
                                    placeholder="Any additional notes or requirements for the AI course generator..."
                                    className="min-h-[120px]"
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
