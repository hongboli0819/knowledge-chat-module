import React from 'react';
import type { Message } from '../../types/chat';
import styles from './MessageItem.module.css';

interface MessageItemProps {
  message: Message;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const formatTime = (date: Date) => {
    const d = new Date(date);
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <div className={`${styles.messageWrapper} ${styles[message.role]}`}>
      <div className={styles.avatar}>
        {message.role === 'user' ? '👤' : '🤖'}
      </div>
      <div className={styles.messageContent}>
        <div className={styles.messageBubble}>
          {message.content}
        </div>
        <div className={styles.timestamp}>
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  );
};

