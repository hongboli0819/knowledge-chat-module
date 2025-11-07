# 知识库对话模块 - 集成文档

本文档详细说明如何将知识库对话模块集成到宿主应用中。

## 📋 目录

- [功能概述](#功能概述)
- [独立运行](#独立运行)
- [前端集成](#前端集成)
- [API 适配器](#api-适配器)
- [示例代码](#示例代码)
- [常见问题](#常见问题)

---

## 功能概述

### 核心功能

1. **对话管理**
   - 新建对话
   - 切换对话
   - 删除对话
   - 对话历史记录

2. **消息系统**
   - 发送/接收消息
   - 消息展示（用户/助手）
   - 实时对话

3. **素材库**
   - 文件上传（拖拽/点击）
   - 文件列表展示
   - 文件预览/删除
   - 支持多种文件类型

4. **UI 交互**
   - 侧边栏收起/展开
   - 视图切换（对话/素材库）
   - 响应式设计

### 功能边界

- ✅ 提供完整的对话和素材管理 UI
- ✅ 支持事件上报和状态同步
- ✅ 可自定义 API 适配器
- ❌ 不包含后端服务（需宿主提供）
- ❌ 不处理用户认证（由宿主负责）

---

## 独立运行

### 运行步骤

1. **安装依赖**
   ```bash
   npm install
   ```

2. **启动 Demo**
   ```bash
   npm run dev
   ```

3. **访问应用**
   打开浏览器访问 http://localhost:8082

### Demo 模式说明

- 无需后端，使用 Mock 数据
- 消息自动回复（模拟）
- 文件上传使用 Blob URL
- 所有功能完整可用

---

## 前端集成

### 方式一：直接导入（推荐）

```tsx
import { ChatModule } from '@org/knowledge-chat';
import type { ModuleConfig } from '@org/knowledge-chat';

function App() {
  const config: ModuleConfig = {
    // 配置选项
  };

  return <ChatModule config={config} />;
}
```

### 方式二：使用路由

```tsx
import { chatModuleRoutes } from '@org/knowledge-chat';
import { useRoutes } from 'react-router-dom';

function App() {
  const routes = useRoutes([
    {
      path: '/chat/*',
      children: chatModuleRoutes
    }
  ]);

  return routes;
}
```

### 配置选项

#### 基础配置

```tsx
const config: ModuleConfig = {
  basePath: '/chat',           // 路由前缀
  assetBaseUrl: '/assets',     // 静态资源前缀
};
```

#### 主题配置

```tsx
const config: ModuleConfig = {
  theme: {
    primaryColor: '#1890ff',          // 主色调
    sidebarWidth: '280px',            // 侧边栏宽度
    sidebarCollapsedWidth: '60px'     // 收起时宽度
  }
};
```

#### 功能配置

```tsx
const config: ModuleConfig = {
  features: {
    enableAssetLibrary: true,               // 是否启用素材库
    maxFileSize: 10 * 1024 * 1024,         // 最大文件大小（字节）
    allowedFileTypes: [                     // 允许的文件类型
      'application/pdf',
      'application/msword',
      'text/plain',
      'image/*'
    ]
  }
};
```

---

## API 适配器

### 实现 ApiClient

```tsx
import type { ApiClient } from '@org/knowledge-chat';

const apiClient: ApiClient = {
  // GET 请求
  get: async <T>(url: string, init?: RequestInit): Promise<T> => {
    const response = await fetch(url, {
      ...init,
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        ...init?.headers
      }
    });
    if (!response.ok) throw new Error('Request failed');
    return response.json();
  },

  // POST 请求
  post: async <T>(url: string, body?: unknown, init?: RequestInit): Promise<T> => {
    const response = await fetch(url, {
      ...init,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
        ...init?.headers
      },
      body: JSON.stringify(body)
    });
    if (!response.ok) throw new Error('Request failed');
    return response.json();
  },

  // 文件上传
  upload: async <T>(url: string, file: File, init?: RequestInit): Promise<T> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(url, {
      ...init,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        ...init?.headers
      },
      body: formData
    });
    if (!response.ok) throw new Error('Upload failed');
    return response.json();
  }
};
```

### 配置适配器

```tsx
const config: ModuleConfig = {
  adapters: {
    api: apiClient,
    logger: {
      info: (...args) => console.log('[INFO]', ...args),
      warn: (...args) => console.warn('[WARN]', ...args),
      error: (...args) => console.error('[ERROR]', ...args)
    }
  }
};
```

---

## 示例代码

### 完整集成示例

```tsx
import React from 'react';
import { ChatModule } from '@org/knowledge-chat';
import type { ModuleConfig, ChatEvent, ApiClient } from '@org/knowledge-chat';

// 1. 创建 API 客户端
const apiClient: ApiClient = {
  get: (url) => fetch(url).then(r => r.json()),
  post: (url, body) => fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).then(r => r.json()),
  upload: (url, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return fetch(url, { method: 'POST', body: formData }).then(r => r.json());
  }
};

// 2. 配置模块
const config: ModuleConfig = {
  basePath: '/chat',
  theme: {
    primaryColor: '#1890ff'
  },
  features: {
    enableAssetLibrary: true,
    maxFileSize: 20 * 1024 * 1024,
    allowedFileTypes: ['application/pdf', 'image/*']
  },
  adapters: {
    api: apiClient,
    logger: console
  }
};

// 3. 使用模块
function App() {
  const handleEvent = (event: ChatEvent) => {
    // 处理模块事件
    switch (event.type) {
      case 'chat:created':
        console.log('新建对话:', event.payload.chatId);
        break;
      case 'message:sent':
        console.log('发送消息:', event.payload);
        break;
      case 'asset:uploaded':
        console.log('上传文件:', event.payload);
        break;
    }
  };

  return (
    <div style={{ height: '100vh' }}>
      <ChatModule config={config} onEvent={handleEvent} />
    </div>
  );
}

export default App;
```

### 后端 API 接口

模块期望以下后端接口（可选）：

#### 发送消息
```
POST /api/chat/:chatId/message
Body: { content: string }
Response: { reply: string }
```

#### 上传文件
```
POST /api/assets/upload
Body: FormData { file: File }
Response: {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  url: string;
  uploadedAt: Date;
}
```

---

## 常见问题

### Q1: 如何禁用素材库功能？

```tsx
const config: ModuleConfig = {
  features: {
    enableAssetLibrary: false
  }
};
```

### Q2: 如何自定义主题颜色？

```tsx
const config: ModuleConfig = {
  theme: {
    primaryColor: '#ff6b6b',  // 自定义颜色
  }
};
```

或通过 CSS 变量：

```css
:root {
  --kb-primary-color: #ff6b6b;
  --kb-sidebar-bg: #f8f9fa;
}
```

### Q3: 如何处理文件上传失败？

模块会自动显示错误状态。你可以通过 logger 适配器捕获错误：

```tsx
const config: ModuleConfig = {
  adapters: {
    logger: {
      error: (...args) => {
        // 上报到错误监控服务
        errorReporting.log(...args);
      }
    }
  }
};
```

### Q4: 没有配置 API 适配器会怎样？

模块会进入 Demo 模式：
- 消息自动回复（模拟）
- 文件上传使用本地 Blob
- 所有功能可用，但数据不持久化

### Q5: 如何集成到 Next.js 应用？

```tsx
'use client';  // 标记为客户端组件

import dynamic from 'next/dynamic';

const ChatModule = dynamic(
  () => import('@org/knowledge-chat').then(mod => ({ default: mod.ChatModule })),
  { ssr: false }
);

export default function ChatPage() {
  return <ChatModule />;
}
```

### Q6: 如何监听所有事件？

```tsx
const handleEvent = (event: ChatEvent) => {
  // 统一处理所有事件
  console.log('Event type:', event.type);
  console.log('Event payload:', event.payload);
  
  // 可以发送到分析服务
  analytics.track(event.type, event.payload);
};

<ChatModule onEvent={handleEvent} />
```

### Q7: 样式被宿主应用覆盖怎么办？

模块使用 CSS Modules 隔离样式，但如果仍有问题：

1. 确保宿主应用的全局样式不使用 `*` 选择器
2. 使用 `data-module="knowledge-chat"` 选择器提高优先级
3. 通过 CSS 变量定制而非直接覆盖

---

## 🆘 需要帮助？

- 查看 [README.md](./README.md) 了解基础用法
- 查看 [src/types/public.ts](./src/types/public.ts) 了解完整类型定义
- 运行 `npm run dev` 查看 Demo 示例
- 提交 Issue 获取支持

