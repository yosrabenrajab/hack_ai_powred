import React, { useState, useEffect } from 'react';
import AssetService from '@/services/AssetService';
import type { Asset } from '@/types/asset';
import { toast } from "sonner";
import { format } from 'date-fns';
import { Download, MoreHorizontal, Trash2, Upload } from 'lucide-react';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";


const AssetsPage: React.FC = () => {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [customName, setCustomName] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);

    const fetchAssets = async () => {
        try {
            setIsLoading(true);
            const response = await AssetService.getAssets();
            setAssets(response.data);
        } catch (error) {
            console.error("Error fetching assets:", error);
            toast.error("Failed to load assets. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAssets();
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);

            // --- THIS IS THE NEW LOGIC ---
            // Get filename without extension
            const lastDot = file.name.lastIndexOf('.');
            const filenameWithoutExt = (lastDot === -1) ? file.name : file.name.substring(0, lastDot);

            // Set the custom name state with the filename
            setCustomName(filenameWithoutExt);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            toast.error("No file selected.");
            return;
        }
        setIsUploading(true);
        try {
            await AssetService.uploadAsset(selectedFile, customName.trim());
            toast.success(`File "${customName || selectedFile.name}" uploaded successfully.`);
            fetchAssets();
            // Reset fields
            setSelectedFile(null);
            setCustomName('');
            const fileInput = document.getElementById('file-upload') as HTMLInputElement;
            if (fileInput) fileInput.value = '';
        } catch (error: any) {
            // <<<--- THIS IS THE IMPORTANT CHANGE --->>>
            console.error("Upload error response from server:", error.response?.data);

            const errorMessage =
                error.response?.data?.file?.[0] ||
                JSON.stringify(error.response?.data) || // Fallback to stringify the whole error object
                "Upload failed.";

            toast.error("Upload Failed", {
                description: errorMessage
            });
        } finally {
            setIsUploading(false);
        }
    };

    const handleDelete = async () => {
        if (!assetToDelete) return;

        try {
            await AssetService.deleteAsset(assetToDelete.id);
            toast.success(`"${assetToDelete.name}" has been deleted`);
            await fetchAssets();
        } catch (error) {
            console.error("Delete error:", error);
            toast.error("Failed to delete asset. Please try again.");
        } finally {
            setAssetToDelete(null);
        }
    };

    const handleDownload = async (asset: Asset) => {
        try {
            // Directly use the file_url from the asset
            const link = document.createElement('a');
            link.href = asset.file_url;
            link.download = asset.name || 'download';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success(`Downloading "${asset.name}"`);
        } catch (error) {
            console.error("Download error:", error);
            toast.error("Failed to download file. Please try again.");
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8 space-y-4">
            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <CardTitle>My Assets</CardTitle>
                            <CardDescription>Upload and manage your course materials</CardDescription>
                        </div>
                        <div className="flex flex-col md:flex-row w-full md:w-auto gap-2">
                            <div className="w-full space-y-2">
                                <div className="flex flex-col md:flex-row gap-2">
                                    <Input
                                        id="custom-name"
                                        placeholder="Custom asset name (optional)"
                                        className="flex-1"
                                        value={customName}
                                        onChange={(e) => setCustomName(e.target.value)}
                                        disabled={isUploading}
                                    />
                                </div>
                                <div className="flex flex-col md:flex-row gap-2">
                                    <div className="relative flex-1">
                                        <Input
                                            id="file-upload"
                                            type="file"
                                            className="cursor-pointer"
                                            onChange={handleFileChange}
                                            disabled={isUploading}
                                        />
                                        {isUploading && (
                                            <Progress value={50} className="absolute bottom-0 left-0 right-0 h-1" />
                                        )}
                                    </div>
                                    <Button
                                        onClick={handleUpload}
                                        disabled={!selectedFile || isUploading}
                                        className="whitespace-nowrap w-full md:w-auto"
                                    >
                                        <Upload className="mr-2 h-4 w-4" />
                                        {isUploading ? 'Uploading...' : 'Upload'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Size</TableHead>
                                <TableHead>Uploaded</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8">
                                        <div className="flex justify-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : assets.length > 0 ? (
                                assets.map((asset) => (
                                    <TableRow key={asset.id}>
                                        <TableCell className="font-medium">
                                            <a
                                                href={asset.file_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="hover:underline"
                                            >
                                                {asset.name}
                                            </a>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">{asset.file_type}</TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {formatBytes(asset.file_size)}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {format(new Date(asset.uploaded_at), 'MMM d, yyyy')}
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Open menu</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem asChild>
                                                        <a
                                                            href={asset.file_url}
                                                            download={asset.name}
                                                            className="w-full flex items-center cursor-pointer"
                                                        >
                                                            <Download className="mr-2 h-4 w-4" />
                                                            Download
                                                        </a>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => setAssetToDelete(asset)}
                                                        className="text-destructive cursor-pointer"
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        No assets found. Upload your first file to get started.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <AlertDialog
                open={!!assetToDelete}
                onOpenChange={(open) => !open && setAssetToDelete(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete "{assetToDelete?.name}". This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive hover:bg-destructive/90"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

// Helper function to format file size
function formatBytes(bytes: number | null | undefined, decimals = 2) {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}


export default AssetsPage;