# 知识库对话模块 (Knowledge Chat Module)

一个可插拔、可独立运行、可快速集成的 React 对话模块，支持素材库管理。

## ✨ 功能特性

- 💬 **对话管理**：创建多个对话、切换对话、删除对话
- 📝 **消息展示**：美观的消息气泡、用户/助手角色区分
- 📁 **素材库**：支持文件上传、预览、删除
- 🎨 **主题定制**：支持亮色/暗色主题，可自定义颜色
- 📱 **响应式设计**：侧边栏可收起/展开
- 🔌 **可插拔设计**：完全符合 React 模块开发规范

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 运行 Demo

```bash
npm run dev
```

访问 http://localhost:8082 查看演示应用。

### 构建模块

```bash
npm run build
```

构建产物位于 `dist/` 目录：
- `dist/index.mjs` - ESM 格式
- `dist/index.cjs` - CommonJS 格式
- `dist/index.d.ts` - TypeScript 类型定义

## 📦 集成到宿主应用

### 1. 安装模块

```bash
npm install @org/knowledge-chat
```

### 2. 基础用法

```tsx
import { ChatModule } from '@org/knowledge-chat';

function App() {
  return <ChatModule />;
}
```

### 3. 完整配置

```tsx
import { ChatModule } from '@org/knowledge-chat';
import type { ModuleConfig, ChatEvent, ApiClient } from '@org/knowledge-chat';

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

const config: ModuleConfig = {
  basePath: '/chat',
  theme: {
    primaryColor: '#1890ff',
    sidebarWidth: '280px',
    sidebarCollapsedWidth: '60px'
  },
  features: {
    enableAssetLibrary: true,
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedFileTypes: ['application/pdf', 'image/*', 'text/*']
  },
  adapters: {
    api: apiClient,
    logger: console
  }
};

function App() {
  const handleEvent = (event: ChatEvent) => {
    console.log('Chat event:', event);
  };

  return (
    <ChatModule 
      config={config} 
      onEvent={handleEvent} 
    />
  );
}
```

## 🎯 API 文档

### ModuleProps

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| config | `ModuleConfig` | 否 | 模块配置 |
| onEvent | `(event: ChatEvent) => void` | 否 | 事件回调 |

### ModuleConfig

| 属性 | 类型 | 说明 |
|------|------|------|
| basePath | `string` | 路由前缀 |
| assetBaseUrl | `string` | 静态资源前缀 |
| theme | `ThemeConfig` | 主题配置 |
| features | `FeatureConfig` | 功能配置 |
| adapters | `Adapters` | 适配器配置 |

### ChatEvent 事件类型

- `chat:created` - 创建新对话
- `chat:selected` - 选择对话
- `message:sent` - 发送消息
- `asset:uploaded` - 上传文件
- `sidebar:toggled` - 切换侧边栏
- `view:changed` - 切换视图

## 🏗️ 项目结构

```
knowledge-chat/
├─ src/
│  ├─ index.ts                 # 模块入口
│  ├─ ChatModule.tsx           # 主容器组件
│  ├─ routes.tsx               # 路由配置
│  ├─ components/              # UI组件
│  │  ├─ Sidebar/              # 侧边栏
│  │  ├─ ChatArea/             # 对话区域
│  │  └─ AssetLibrary/         # 素材库
│  ├─ context/                 # Context状态管理
│  ├─ hooks/                   # 自定义Hooks
│  ├─ types/                   # 类型定义
│  └─ styles/                  # CSS Modules样式
├─ demo/                       # 独立演示应用
└─ INTEGRATION.md              # 集成文档
```

## 🎨 样式定制

模块使用 CSS 变量，可以通过覆盖变量来定制样式：

```css
:root {
  --kb-primary-color: #1890ff;
  --kb-sidebar-width: 280px;
  --kb-border-color: #e0e0e0;
  /* 更多变量见 src/styles/variables.css */
}
```

## 📝 开发规范

本模块严格遵循 [React 模块开发规范](./REACT_MODULE_GUIDE_FULL_副本3.md)：

- ✅ 无副作用设计
- ✅ CSS Modules 样式隔离
- ✅ 不创建顶层 Router
- ✅ 依赖注入设计
- ✅ TypeScript 完整类型定义
- ✅ 独立可运行 Demo

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 License

MIT

