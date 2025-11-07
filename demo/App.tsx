import { useState } from 'react';
import { ChatModule } from '../src/ChatModule';
import type { ModuleConfig, ChatEvent } from '../src/types/public';
import './demo.css';

function App() {
  const [events, setEvents] = useState<ChatEvent[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // 模拟API客户端（demo模式下不需要真实API）
  const config: ModuleConfig = {
    basePath: '/chat',
    theme: {
      primaryColor: theme === 'dark' ? '#177ddc' : '#1890ff'
    },
    features: {
      enableAssetLibrary: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedFileTypes: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/*'
      ]
    },
    adapters: {
      logger: {
        info: (...args) => console.log('[INFO]', ...args),
        warn: (...args) => console.warn('[WARN]', ...args),
        error: (...args) => console.error('[ERROR]', ...args)
      }
    }
  };

  const handleEvent = (event: ChatEvent) => {
    console.log('Event:', event);
    setEvents(prev => [...prev.slice(-9), event]); // 保留最近10个事件
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  return (
    <div className="demo-container">
      {/* Demo 控制面板 */}
      <div className="demo-header">
        <h1>知识库对话模块 - Demo</h1>
        <div className="demo-controls">
          <button onClick={toggleTheme} className="theme-toggle">
            {theme === 'light' ? '🌙 暗色' : '☀️ 亮色'}
          </button>
        </div>
      </div>

      {/* 主模块 */}
      <div className="demo-main">
        <ChatModule config={config} onEvent={handleEvent} />
      </div>

      {/* 事件日志 */}
      <div className="demo-footer">
        <div className="event-log">
          <h3>事件日志:</h3>
          <div className="event-list">
            {events.length === 0 ? (
              <div className="event-empty">暂无事件</div>
            ) : (
              events.map((event, index) => (
                <div key={index} className="event-item">
                  <span className="event-type">{event.type}</span>
                  <span className="event-payload">
                    {JSON.stringify(event.payload)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

