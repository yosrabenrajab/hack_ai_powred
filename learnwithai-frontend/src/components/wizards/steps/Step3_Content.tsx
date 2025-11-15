import { useEffect, useState } from 'react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { Input } from '../../ui/input';
import { Button } from '../../ui/button';
import { Checkbox } from '../../ui/checkbox';
import { ScrollArea } from '../../ui/scroll-area';
import { FormField, FormItem, FormControl, FormMessage, FormLabel } from '../../ui/form';
import { Plus, X, Loader2, AlertCircle } from 'lucide-react';
import AssetService from '../../../services/AssetService';
import type { Asset } from '../../../types/asset';
import { toast } from 'sonner';

export function Step3_Content() {
    const { control } = useFormContext();

    // State for managing assets fetching
    const [assets, setAssets] = useState<Asset[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Dynamic array for objectives
    const { fields: objectives, append: appendObjective, remove: removeObjective } = useFieldArray({
        control,
        name: "objectives"
    });

    // We no longer need useFieldArray for assets, we will manage it with checkboxes

    useEffect(() => {
        const fetchAssets = async () => {
            try {
                setIsLoading(true);
                const userAssets = await AssetService.getAssets();
                setAssets(userAssets.data);
                setError(null);
            } catch (err) {
                console.error("Failed to fetch assets:", err);
                setError("Could not load your assets. Please try again later.");
                toast.error("Failed to fetch assets.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchAssets();
    }, []);

    return (
        <div className="space-y-8">
            {/* Learning Objectives Section */}
            <div>
                <h3 className="text-lg font-medium mb-4">Learning Objectives</h3>
                <div className="space-y-3">
                    {objectives.map((field, index) => (
                        <div key={field.id} className="flex gap-2">
                            <FormField
                                control={control}
                                name={`objectives.${index}`}
                                render={({ field }) => (
                                    <FormItem className="flex-1">
                                        <FormControl>
                                            <Input
                                                placeholder={`Objective ${index + 1}`}
                                                {...field}
                                                value={field.value.value}
                                                onChange={(e) => field.onChange({ value: e.target.value })}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="button" variant="outline" size="icon" onClick={() => removeObjective(index)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => appendObjective({ value: "" })} className="mt-2">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Objective
                    </Button>
                </div>
            </div>

            {/* Course Assets Section */}
            <div>
                <h3 className="text-lg font-medium mb-4">Link Your Assets</h3>
                <FormField
                    control={control}
                    name="assets"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-sm">Select the source files the AI should use for this course.</FormLabel>
                            <ScrollArea className="h-48 w-full rounded-md border p-4">
                                {isLoading ? (
                                    <div className="flex items-center justify-center h-full">
                                        <Loader2 className="h-6 w-6 animate-spin" />
                                    </div>
                                ) : error ? (
                                    <div className="flex flex-col items-center justify-center h-full text-destructive">
                                        <AlertCircle className="h-6 w-6 mb-2" />
                                        <p>{error}</p>
                                    </div>
                                ) : assets.length === 0 ? (
                                    <div className="flex items-center justify-center h-full text-muted-foreground">
                                        <p>You haven't uploaded any assets yet.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {assets.map((asset) => (
                                            <FormItem key={asset.id} className="flex flex-row items-center space-x-3 space-y-0">
                                                <FormControl>
                                                    <Checkbox
                                                        checked={field.value?.includes(asset.id.toString())}
                                                        onCheckedChange={(checked) => {
                                                            const currentValue = field.value || [];
                                                            const assetIdStr = asset.id.toString();
                                                            if (checked) {
                                                                if (!currentValue.includes(assetIdStr)) {
                                                                    field.onChange([...currentValue, assetIdStr]);
                                                                }
                                                            } else {
                                                                field.onChange(currentValue.filter((id: string) => id !== assetIdStr));
                                                            }
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormLabel className="font-normal">{asset.name}</FormLabel>
                                            </FormItem>
                                        ))}
                                    </div>
                                )}
                            </ScrollArea>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
        </div>
    );
}