import { useCallback } from 'react';
import { nanoid } from 'nanoid';
import { useChatContext } from '../context/ChatProvider';
import type { Chat, Message } from '../types/chat';

export function useChat() {
  const { state, dispatch, config, onEvent } = useChatContext();

  const createNewChat = useCallback(() => {
    const newChat: Chat = {
      id: nanoid(),
      title: `新对话 ${state.chats.length + 1}`,
      createdAt: new Date(),
      updatedAt: new Date(),
      messageCount: 0
    };

    dispatch({ type: 'CREATE_CHAT', payload: newChat });
    onEvent?.({ type: 'chat:created', payload: { chatId: newChat.id } });

    return newChat;
  }, [state.chats.length, dispatch, onEvent]);

  const selectChat = useCallback((chatId: string) => {
    dispatch({ type: 'SELECT_CHAT', payload: chatId });
    onEvent?.({ type: 'chat:selected', payload: { chatId } });
  }, [dispatch, onEvent]);

  const sendMessage = useCallback(async (content: string) => {
    if (!state.currentChatId) {
      config?.adapters?.logger?.warn('No active chat to send message');
      return;
    }

    const userMessage: Message = {
      id: nanoid(),
      chatId: state.currentChatId,
      role: 'user',
      content,
      timestamp: new Date()
    };

    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
    onEvent?.({ 
      type: 'message:sent', 
      payload: { 
        chatId: state.currentChatId, 
        messageId: userMessage.id,
        content 
      } 
    });

    // 调用API获取回复（如果配置了API客户端）
    const apiClient = config?.adapters?.api;
    if (apiClient) {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const response = await apiClient.post<{ reply: string }>(
          `/api/chat/${state.currentChatId}/message`,
          { content }
        );
        
        const assistantMessage: Message = {
          id: nanoid(),
          chatId: state.currentChatId,
          role: 'assistant',
          content: response.reply,
          timestamp: new Date()
        };
        
        dispatch({ type: 'ADD_MESSAGE', payload: assistantMessage });
      } catch (error) {
        config?.adapters?.logger?.error('Failed to send message:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to send message' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    } else {
      // 模拟回复（demo模式）
      setTimeout(() => {
        const assistantMessage: Message = {
          id: nanoid(),
          chatId: state.currentChatId!,
          role: 'assistant',
          content: `这是对 "${content}" 的回复`,
          timestamp: new Date()
        };
        dispatch({ type: 'ADD_MESSAGE', payload: assistantMessage });
      }, 1000);
    }
  }, [state.currentChatId, dispatch, config, onEvent]);

  const deleteChat = useCallback((chatId: string) => {
    dispatch({ type: 'DELETE_CHAT', payload: chatId });
  }, [dispatch]);

  const updateChatTitle = useCallback((chatId: string, title: string) => {
    dispatch({ type: 'UPDATE_CHAT_TITLE', payload: { chatId, title } });
  }, [dispatch]);

  return {
    chats: state.chats,
    currentChatId: state.currentChatId,
    messages: state.currentChatId ? state.messages[state.currentChatId] || [] : [],
    loading: state.loading,
    error: state.error,
    createNewChat,
    selectChat,
    sendMessage,
    deleteChat,
    updateChatTitle
  };
}

