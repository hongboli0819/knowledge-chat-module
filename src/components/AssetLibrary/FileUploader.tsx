import React, { useRef, useState } from 'react';
import { useAssets } from '../../hooks/useAssets';
import styles from './FileUploader.module.css';

export const FileUploader: React.FC = () => {
  const { uploadFile, uploadProgress } = useAssets();
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    // 上传所有选中的文件
    for (let i = 0; i < files.length; i++) {
      await uploadFile(files[i]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
    // 清空input，允许重复上传同一文件
    e.target.value = '';
  };

  return (
    <div className={styles.uploader}>
      <div
        className={`${styles.dropZone} ${dragOver ? styles.dragOver : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        <div className={styles.icon}>📤</div>
        <div className={styles.title}>拖拽文件到这里或点击上传</div>
        <div className={styles.hint}>支持 PDF、Word、TXT、图片等多种格式</div>
        <input
          ref={fileInputRef}
          type="file"
          className={styles.fileInput}
          onChange={handleInputChange}
          multiple
          accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif,.webp"
        />
      </div>

      {/* 上传进度 */}
      {uploadProgress.length > 0 && (
        <div className={styles.progressList}>
          {uploadProgress.map(progress => (
            <div key={progress.id} className={styles.progressItem}>
              <div className={styles.progressHeader}>
                <span className={styles.fileName}>{progress.fileName}</span>
                <span className={`${styles.status} ${styles[progress.status]}`}>
                  {progress.status === 'uploading' && `${progress.progress}%`}
                  {progress.status === 'success' && '✓ 完成'}
                  {progress.status === 'error' && '✗ 失败'}
                </span>
              </div>
              <div className={styles.progressBar}>
                <div 
                  className={`${styles.fill} ${styles[progress.status]}`}
                  style={{ width: `${progress.progress}%` }}
                />
              </div>
              {progress.error && (
                <div className={styles.errorMessage}>{progress.error}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

