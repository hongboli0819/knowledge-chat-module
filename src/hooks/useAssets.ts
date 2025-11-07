import { useCallback } from 'react';
import { nanoid } from 'nanoid';
import { useAssetContext } from '../context/AssetProvider';
import type { Asset, UploadProgress } from '../types/asset';

export function useAssets() {
  const { state, dispatch, config, onEvent } = useAssetContext();

  const uploadFile = useCallback(async (file: File): Promise<Asset | null> => {
    const apiClient = config?.adapters?.api;
    
    // 验证文件大小
    const maxSize = config?.features?.maxFileSize || 10 * 1024 * 1024; // 默认10MB
    if (file.size > maxSize) {
      const errorMsg = `文件大小超过限制 ${Math.round(maxSize / 1024 / 1024)}MB`;
      config?.adapters?.logger?.error(errorMsg);
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
      return null;
    }

    // 验证文件类型（如果配置了）
    const allowedTypes = config?.features?.allowedFileTypes;
    if (allowedTypes && allowedTypes.length > 0) {
      const isAllowed = allowedTypes.some(type => {
        if (type.endsWith('/*')) {
          return file.type.startsWith(type.replace('/*', ''));
        }
        return file.type === type;
      });
      
      if (!isAllowed) {
        const errorMsg = '不支持的文件类型';
        config?.adapters?.logger?.error(errorMsg);
        dispatch({ type: 'SET_ERROR', payload: errorMsg });
        return null;
      }
    }

    const uploadId = nanoid();
    const progressItem: UploadProgress = {
      id: uploadId,
      fileName: file.name,
      progress: 0,
      status: 'uploading'
    };

    dispatch({ type: 'UPDATE_UPLOAD_PROGRESS', payload: progressItem });

    try {
      if (apiClient) {
        // 真实上传
        const uploadedAsset = await apiClient.upload<Asset>(
          '/api/assets/upload',
          file
        );
        
        dispatch({ type: 'ADD_ASSET', payload: uploadedAsset });
        dispatch({ 
          type: 'UPDATE_UPLOAD_PROGRESS', 
          payload: { ...progressItem, progress: 100, status: 'success' } 
        });
        
        onEvent?.({ 
          type: 'asset:uploaded', 
          payload: { assetId: uploadedAsset.id, fileName: file.name } 
        });

        // 3秒后移除进度条
        setTimeout(() => {
          dispatch({ type: 'REMOVE_UPLOAD_PROGRESS', payload: uploadId });
        }, 3000);

        return uploadedAsset;
      } else {
        // 模拟上传（demo模式）
        const mockAsset: Asset = {
          id: nanoid(),
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          uploadedAt: new Date(),
          url: URL.createObjectURL(file)
        };

        // 模拟上传进度
        for (let i = 0; i <= 100; i += 20) {
          await new Promise(resolve => setTimeout(resolve, 200));
          dispatch({ 
            type: 'UPDATE_UPLOAD_PROGRESS', 
            payload: { ...progressItem, progress: i, status: 'uploading' } 
          });
        }

        dispatch({ type: 'ADD_ASSET', payload: mockAsset });
        dispatch({ 
          type: 'UPDATE_UPLOAD_PROGRESS', 
          payload: { ...progressItem, progress: 100, status: 'success' } 
        });

        onEvent?.({ 
          type: 'asset:uploaded', 
          payload: { assetId: mockAsset.id, fileName: file.name } 
        });

        setTimeout(() => {
          dispatch({ type: 'REMOVE_UPLOAD_PROGRESS', payload: uploadId });
        }, 3000);

        return mockAsset;
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : '上传失败';
      config?.adapters?.logger?.error('Upload failed:', error);
      
      dispatch({ 
        type: 'UPDATE_UPLOAD_PROGRESS', 
        payload: { ...progressItem, status: 'error', error: errorMsg } 
      });
      dispatch({ type: 'SET_ERROR', payload: errorMsg });

      setTimeout(() => {
        dispatch({ type: 'REMOVE_UPLOAD_PROGRESS', payload: uploadId });
      }, 5000);

      return null;
    }
  }, [config, dispatch, onEvent]);

  const deleteAsset = useCallback((assetId: string) => {
    dispatch({ type: 'REMOVE_ASSET', payload: assetId });
  }, [dispatch]);

  return {
    assets: state.assets,
    uploadProgress: state.uploadProgress,
    loading: state.loading,
    error: state.error,
    uploadFile,
    deleteAsset
  };
}

