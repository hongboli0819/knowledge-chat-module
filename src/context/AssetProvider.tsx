import React, { createContext, useContext, useReducer, useMemo, type ReactNode } from 'react';
import type { ModuleConfig, ChatEvent } from '../types/public';
import type { AssetState, AssetAction } from '../types/asset';

interface AssetContextValue {
  state: AssetState;
  dispatch: React.Dispatch<AssetAction>;
  config?: ModuleConfig;
  onEvent?: (event: ChatEvent) => void;
}

const AssetContext = createContext<AssetContextValue | null>(null);

function assetReducer(state: AssetState, action: AssetAction): AssetState {
  switch (action.type) {
    case 'ADD_ASSET':
      return {
        ...state,
        assets: [action.payload, ...state.assets]
      };
    
    case 'REMOVE_ASSET':
      return {
        ...state,
        assets: state.assets.filter(asset => asset.id !== action.payload)
      };
    
    case 'SET_ASSETS':
      return {
        ...state,
        assets: action.payload
      };
    
    case 'UPDATE_UPLOAD_PROGRESS': {
      const existing = state.uploadProgress.find(p => p.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          uploadProgress: state.uploadProgress.map(p =>
            p.id === action.payload.id ? action.payload : p
          )
        };
      }
      return {
        ...state,
        uploadProgress: [...state.uploadProgress, action.payload]
      };
    }
    
    case 'REMOVE_UPLOAD_PROGRESS':
      return {
        ...state,
        uploadProgress: state.uploadProgress.filter(p => p.id !== action.payload)
      };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    default:
      return state;
  }
}

const initialState: AssetState = {
  assets: [],
  uploadProgress: [],
  loading: false,
  error: null
};

export function AssetProvider({ 
  children, 
  config, 
  onEvent 
}: { 
  children: ReactNode;
  config?: ModuleConfig;
  onEvent?: (event: ChatEvent) => void;
}) {
  const [state, dispatch] = useReducer(assetReducer, initialState);

  const value = useMemo(() => ({ 
    state, 
    dispatch, 
    config, 
    onEvent 
  }), [state, config, onEvent]);

  return (
    <AssetContext.Provider value={value}>
      {children}
    </AssetContext.Provider>
  );
}

export function useAssetContext() {
  const ctx = useContext(AssetContext);
  if (!ctx) {
    throw new Error('useAssetContext must be used within AssetProvider');
  }
  return ctx;
}

