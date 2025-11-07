/**
 * 公共API类型定义 - 供宿主应用集成使用
 */

export interface ApiClient {
  get<T>(url: string, init?: RequestInit): Promise<T>;
  post<T>(url: string, body?: unknown, init?: RequestInit): Promise<T>;
  upload<T>(url: string, file: File, init?: RequestInit): Promise<T>;
}

export interface Logger {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

export interface ModuleConfig {
  basePath?: string;              // 路由前缀，如 "/chat"
  assetBaseUrl?: string;          // 静态资源前缀
  theme?: {
    primaryColor?: string;
    sidebarWidth?: string;
    sidebarCollapsedWidth?: string;
  };
  adapters?: {
    api?: ApiClient;
    logger?: Logger;
  };
  features?: {
    enableAssetLibrary?: boolean;  // 是否启用素材库
    maxFileSize?: number;          // 最大文件大小（字节）
    allowedFileTypes?: string[];   // 允许的文件类型
  };
}

export interface ModuleProps {
  config?: ModuleConfig;
  onEvent?: (event: ChatEvent) => void;
}

export type ChatEvent = 
  | { type: 'chat:created'; payload: { chatId: string } }
  | { type: 'chat:selected'; payload: { chatId: string } }
  | { type: 'message:sent'; payload: { chatId: string; messageId: string; content: string } }
  | { type: 'asset:uploaded'; payload: { assetId: string; fileName: string } }
  | { type: 'sidebar:toggled'; payload: { collapsed: boolean } }
  | { type: 'view:changed'; payload: { view: 'chat' | 'assets' } };

