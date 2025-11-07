import React from 'react';
import type { Chat } from '../../types/chat';
import styles from './HistoryItem.module.css';

interface HistoryItemProps {
  chat: Chat;
  active: boolean;
  collapsed: boolean;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}

export const HistoryItem: React.FC<HistoryItemProps> = ({
  chat,
  active,
  collapsed,
  onClick,
  onDelete
}) => {
  return (
    <button
      className={`${styles.historyItem} ${active ? styles.active : ''} ${collapsed ? styles.collapsed : ''}`}
      onClick={onClick}
      title={chat.title}
    >
      <span className={styles.icon}>💬</span>
      <div className={styles.content}>
        <p className={styles.title}>{chat.title}</p>
        {chat.preview && <p className={styles.preview}>{chat.preview}</p>}
      </div>
      {!collapsed && (
        <button
          className={styles.deleteButton}
          onClick={onDelete}
          title="删除对话"
        >
          ×
        </button>
      )}
    </button>
  );
};

