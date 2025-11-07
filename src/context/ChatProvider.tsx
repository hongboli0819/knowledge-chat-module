import React, { createContext, useContext, useReducer, useMemo, type ReactNode } from 'react';
import type { ModuleConfig, ChatEvent } from '../types/public';
import type { ChatState, ChatAction } from '../types/chat';

interface ChatContextValue {
  state: ChatState;
  dispatch: React.Dispatch<ChatAction>;
  config?: ModuleConfig;
  onEvent?: (event: ChatEvent) => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'CREATE_CHAT':
      return {
        ...state,
        chats: [action.payload, ...state.chats],
        currentChatId: action.payload.id,
        messages: { ...state.messages, [action.payload.id]: [] }
      };
    
    case 'SELECT_CHAT':
      return { 
        ...state, 
        currentChatId: action.payload 
      };
    
    case 'ADD_MESSAGE': {
      const chatId = action.payload.chatId;
      const currentMessages = state.messages[chatId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [chatId]: [...currentMessages, action.payload]
        },
        chats: state.chats.map(chat => 
          chat.id === chatId 
            ? { 
                ...chat, 
                messageCount: chat.messageCount + 1,
                updatedAt: new Date(),
                preview: action.payload.content.slice(0, 50)
              }
            : chat
        )
      };
    }
    
    case 'LOAD_HISTORY':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.payload.chatId]: action.payload.messages
        }
      };
    
    case 'DELETE_CHAT':
      return {
        ...state,
        chats: state.chats.filter(chat => chat.id !== action.payload),
        messages: Object.fromEntries(
          Object.entries(state.messages).filter(([id]) => id !== action.payload)
        ),
        currentChatId: state.currentChatId === action.payload ? null : state.currentChatId
      };
    
    case 'UPDATE_CHAT_TITLE':
      return {
        ...state,
        chats: state.chats.map(chat =>
          chat.id === action.payload.chatId
            ? { ...chat, title: action.payload.title }
            : chat
        )
      };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    default:
      return state;
  }
}

const initialState: ChatState = {
  chats: [],
  currentChatId: null,
  messages: {},
  loading: false,
  error: null
};

export function ChatProvider({ 
  children, 
  config, 
  onEvent 
}: { 
  children: ReactNode;
  config?: ModuleConfig;
  onEvent?: (event: ChatEvent) => void;
}) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  const value = useMemo(() => ({ 
    state, 
    dispatch, 
    config, 
    onEvent 
  }), [state, config, onEvent]);

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChatContext must be used within ChatProvider');
  }
  return ctx;
}

