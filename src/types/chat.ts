/**
 * 对话相关类型定义
 */

export interface Message {
  id: string;
  chatId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  attachments?: Attachment[];
}

export interface Chat {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  messageCount: number;
  preview?: string;  // 最后一条消息预览
}

export interface Attachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  url: string;
}

export interface ChatState {
  chats: Chat[];
  currentChatId: string | null;
  messages: Record<string, Message[]>;  // chatId -> messages[]
  loading: boolean;
  error: string | null;
}

export type ChatAction =
  | { type: 'CREATE_CHAT'; payload: Chat }
  | { type: 'SELECT_CHAT'; payload: string }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'LOAD_HISTORY'; payload: { chatId: string; messages: Message[] } }
  | { type: 'DELETE_CHAT'; payload: string }
  | { type: 'UPDATE_CHAT_TITLE'; payload: { chatId: string; title: string } }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

