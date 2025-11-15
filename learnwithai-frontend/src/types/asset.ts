export interface Asset {
    id: number;
    owner_username: string;
    file_url: string; // URL to view/download the file
    name: string;
    file_type: string;
    file_size: number;
    uploaded_at: string; // ISO date string
}