/**
 * 知识库对话模块 - 公共API导出
 * 遵循React模块开发规范：无副作用、可注入、可插拔
 */

// 主组件
export { ChatModule } from './ChatModule';

// 路由配置（可选）
export { chatModuleRoutes } from './routes';

// 公共类型
export type { 
  ModuleProps, 
  ModuleConfig, 
  ApiClient, 
  Logger, 
  ChatEvent 
} from './types/public';

export type {
  Chat,
  Message,
  Attachment
} from './types/chat';

export type {
  Asset,
  UploadProgress
} from './types/asset';

// Context Providers（高级用法）
export { ChatProvider, useChatContext } from './context/ChatProvider';
export { AssetProvider, useAssetContext } from './context/AssetProvider';

// Hooks（高级用法）
export { useChat } from './hooks/useChat';
export { useAssets } from './hooks/useAssets';
export { useSidebar } from './hooks/useSidebar';

