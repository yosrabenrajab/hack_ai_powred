import apiClient from './apiClient';
import type { Asset } from '@/types/asset';

/**
 * Fetches all assets for the currently logged-in user.
 */
const getAssets = (): Promise<{ data: Asset[] }> => {
    return apiClient.get('/assets/');
};

/**
 * Uploads a new asset file.
 * The backend expects multipart/form-data for file uploads.
 * @param file The file object to upload.
 * @param customName Optional custom name for the asset.
 */
const uploadAsset = (file: File, customName?: string): Promise<{ data: Asset }> => {
    const formData = new FormData();
    formData.append('file', file);
    if (customName) {
        formData.append('name', customName);
    }
    return apiClient.post('/assets/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
};

/**
 * Downloads an asset file.
 * @param assetId The ID of the asset to download.
 * @returns A promise that resolves to the download URL.
 */
const downloadAsset = async (assetId: number): Promise<string> => {
    const response = await apiClient.get(`/assets/${assetId}/download/`, {
        responseType: 'blob',
    });
    
    // Create a blob URL for the file
    const url = window.URL.createObjectURL(new Blob([response.data]));
    return url;
};

/**
 * Deletes a specific asset by its ID.
 * @param assetId The ID of the asset to delete.
 */
const deleteAsset = (assetId: number): Promise<void> => {
    return apiClient.delete(`/assets/${assetId}/`);
};

const AssetService = {
    getAssets,
    uploadAsset,
    downloadAsset,
    deleteAsset,
};

export default AssetService;