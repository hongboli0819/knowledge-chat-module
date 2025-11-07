import React from 'react';
import { useChat } from '../../hooks/useChat';
import { HistoryItem } from './HistoryItem';
import styles from './Sidebar.module.css';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigateToAssets: () => void;
  onNavigateToChat: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  onNavigateToAssets
}) => {
  const { chats, currentChatId, createNewChat, selectChat, deleteChat } = useChat();

  const handleNewChat = () => {
    createNewChat();
  };

  const handleSelectChat = (chatId: string) => {
    selectChat(chatId);
  };

  const handleDeleteChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    if (confirm('确定要删除这个对话吗？')) {
      deleteChat(chatId);
    }
  };

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      {/* 头部 - 新建对话 + 收起按钮 */}
      <div className={styles.header}>
        <button 
          className={styles.newChatButton}
          onClick={handleNewChat}
          title="新建对话"
        >
          {collapsed ? '+' : '+ 新建对话'}
        </button>
        <button 
          className={styles.collapseButton}
          onClick={onToggleCollapse}
          title={collapsed ? '展开侧边栏' : '收起侧边栏'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* 素材库按钮 */}
      <div className={styles.navigation}>
        <button 
          className={styles.assetButton}
          onClick={onNavigateToAssets}
          title="素材库"
        >
          <span>📁</span>
          <span className={styles.text}>素材库</span>
        </button>
      </div>

      {/* 对话历史 */}
      <div className={styles.historySection}>
        <div className={styles.historyTitle}>对话历史</div>
        <div className={styles.historyList}>
          {chats.map(chat => (
            <HistoryItem
              key={chat.id}
              chat={chat}
              active={chat.id === currentChatId}
              collapsed={collapsed}
              onClick={() => handleSelectChat(chat.id)}
              onDelete={(e) => handleDeleteChat(e, chat.id)}
            />
          ))}
        </div>
      </div>
    </aside>
  );
};

