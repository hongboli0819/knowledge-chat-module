import React, { useEffect, useRef } from 'react';
import { useChat } from '../../hooks/useChat';
import { MessageItem } from './MessageItem';
import { InputBox } from './InputBox';
import styles from './ChatArea.module.css';

export const ChatArea: React.FC = () => {
  const { messages, currentChatId, sendMessage, loading, chats } = useChat();
  const messageListRef = useRef<HTMLDivElement>(null);

  const currentChat = chats.find(c => c.id === currentChatId);

  // 自动滚动到底部
  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (content: string) => {
    sendMessage(content);
  };

  // 如果没有选中的对话，显示空状态
  if (!currentChatId) {
    return (
      <div className={styles.chatArea}>
        <div className={styles.emptyState}>
          <div className={styles.icon}>💬</div>
          <div className={styles.text}>选择一个对话或创建新对话</div>
          <div className={styles.hint}>点击左侧 "+ 新建对话" 按钮开始</div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.chatArea}>
      {/* 头部 */}
      <div className={styles.header}>
        <h2>{currentChat?.title || '对话'}</h2>
      </div>

      {/* 消息列表 */}
      <div className={styles.messageList} ref={messageListRef}>
        {messages.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.icon}>👋</div>
            <div className={styles.text}>开始对话吧！</div>
            <div className={styles.hint}>在下方输入框输入消息</div>
          </div>
        ) : (
          messages.map(message => (
            <MessageItem key={message.id} message={message} />
          ))
        )}
      </div>

      {/* 输入区域 */}
      <div className={styles.inputArea}>
        <InputBox onSend={handleSend} disabled={loading} />
      </div>
    </div>
  );
};

