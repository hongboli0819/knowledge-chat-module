import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar/Sidebar';
import { ChatArea } from './components/ChatArea/ChatArea';
import { AssetLibrary } from './components/AssetLibrary/AssetLibrary';
import { ChatProvider } from './context/ChatProvider';
import { AssetProvider } from './context/AssetProvider';
import type { ModuleProps } from './types/public';
import './styles/variables.css';
import styles from './styles/layout.module.css';

export const ChatModule: React.FC<ModuleProps> = ({ config, onEvent }) => {
  const [currentView, setCurrentView] = useState<'chat' | 'assets'>('chat');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleNavigateToAssets = () => {
    setCurrentView('assets');
    onEvent?.({ type: 'view:changed', payload: { view: 'assets' } });
  };

  const handleNavigateToChat = () => {
    setCurrentView('chat');
    onEvent?.({ type: 'view:changed', payload: { view: 'chat' } });
  };

  const handleToggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
    onEvent?.({ type: 'sidebar:toggled', payload: { collapsed: !sidebarCollapsed } });
  };

  // 应用主题配置
  useEffect(() => {
    if (config?.theme) {
      const root = document.documentElement;
      if (config.theme.primaryColor) {
        root.style.setProperty('--kb-primary-color', config.theme.primaryColor);
      }
      if (config.theme.sidebarWidth) {
        root.style.setProperty('--kb-sidebar-width', config.theme.sidebarWidth);
      }
      if (config.theme.sidebarCollapsedWidth) {
        root.style.setProperty('--kb-sidebar-collapsed-width', config.theme.sidebarCollapsedWidth);
      }
    }
  }, [config?.theme]);

  return (
    <ChatProvider config={config} onEvent={onEvent}>
      <AssetProvider config={config} onEvent={onEvent}>
        <div className={styles.container} data-module="knowledge-chat">
          {/* 侧边栏 */}
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={handleToggleSidebar}
            onNavigateToAssets={handleNavigateToAssets}
            onNavigateToChat={handleNavigateToChat}
          />
          
          {/* 主内容区 */}
          <main className={styles.mainContent}>
            {currentView === 'chat' ? (
              <ChatArea />
            ) : (
              <AssetLibrary onBack={handleNavigateToChat} />
            )}
          </main>
        </div>
      </AssetProvider>
    </ChatProvider>
  );
};

