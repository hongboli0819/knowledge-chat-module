import React from 'react';
import { useAssets } from '../../hooks/useAssets';
import type { Asset } from '../../types/asset';
import styles from './FileList.module.css';

export const FileList: React.FC = () => {
  const { assets, deleteAsset } = useAssets();

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (date: Date): string => {
    const d = new Date(date);
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${month}-${day}`;
  };

  const getFileIcon = (asset: Asset): string => {
    if (asset.fileType.startsWith('image/')) {
      return asset.url;
    }
    if (asset.fileType.includes('pdf')) return '📄';
    if (asset.fileType.includes('word') || asset.fileType.includes('document')) return '📝';
    if (asset.fileType.includes('text')) return '📃';
    return '📎';
  };

  const handleDelete = (e: React.MouseEvent, assetId: string) => {
    e.stopPropagation();
    if (confirm('确定要删除这个文件吗？')) {
      deleteAsset(assetId);
    }
  };

  const handleFileClick = (asset: Asset) => {
    // 在新窗口打开文件
    window.open(asset.url, '_blank');
  };

  if (assets.length === 0) {
    return (
      <div className={styles.fileList}>
        <div className={styles.title}>我的文件 (0)</div>
        <div className={styles.emptyState}>
          暂无文件，请上传文件
        </div>
      </div>
    );
  }

  return (
    <div className={styles.fileList}>
      <div className={styles.title}>我的文件 ({assets.length})</div>
      <div className={styles.grid}>
        {assets.map(asset => {
          const icon = getFileIcon(asset);
          const isImage = asset.fileType.startsWith('image/');
          
          return (
            <div 
              key={asset.id} 
              className={styles.fileItem}
              onClick={() => handleFileClick(asset)}
              title={asset.fileName}
            >
              <div className={styles.fileIcon}>
                {isImage ? (
                  <img src={icon} alt={asset.fileName} />
                ) : (
                  <span>{icon}</span>
                )}
              </div>
              <div className={styles.fileName}>{asset.fileName}</div>
              <div className={styles.fileInfo}>
                <span>{formatFileSize(asset.fileSize)}</span>
                <span>{formatDate(asset.uploadedAt)}</span>
              </div>
              <button
                className={styles.deleteButton}
                onClick={(e) => handleDelete(e, asset.id)}
                title="删除"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

