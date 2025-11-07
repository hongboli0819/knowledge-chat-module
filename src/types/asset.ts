/**
 * 素材相关类型定义
 */

export interface Asset {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: Date;
  url: string;
  thumbnail?: string;
  metadata?: Record<string, unknown>;
}

export interface UploadProgress {
  id: string;
  fileName: string;
  progress: number;  // 0-100
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

export interface AssetState {
  assets: Asset[];
  uploadProgress: UploadProgress[];
  loading: boolean;
  error: string | null;
}

export type AssetAction =
  | { type: 'ADD_ASSET'; payload: Asset }
  | { type: 'REMOVE_ASSET'; payload: string }
  | { type: 'SET_ASSETS'; payload: Asset[] }
  | { type: 'UPDATE_UPLOAD_PROGRESS'; payload: UploadProgress }
  | { type: 'REMOVE_UPLOAD_PROGRESS'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

