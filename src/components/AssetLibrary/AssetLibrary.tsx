import React from 'react';
import { FileUploader } from './FileUploader';
import { FileList } from './FileList';
import styles from './AssetLibrary.module.css';

interface AssetLibraryProps {
  onBack: () => void;
}

export const AssetLibrary: React.FC<AssetLibraryProps> = ({ onBack }) => {
  return (
    <div className={styles.assetLibrary}>
      {/* 头部 */}
      <div className={styles.header}>
        <button 
          className={styles.backButton}
          onClick={onBack}
          title="返回对话"
        >
          ←
        </button>
        <h2>素材库</h2>
      </div>

      {/* 内容区 */}
      <div className={styles.content}>
        {/* 上传区域 */}
        <div className={styles.uploadSection}>
          <FileUploader />
        </div>

        {/* 文件列表 */}
        <div className={styles.assetList}>
          <FileList />
        </div>
      </div>
    </div>
  );
};

