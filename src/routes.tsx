import { ChatModule } from './ChatModule';

/**
 * 路由配置 - 供宿主应用使用
 * 宿主可以通过 React Router 将这些路由挂载到任意路径
 */

// RouteObject类型（兼容 react-router-dom v6）
export interface RouteObject {
  path: string;
  element?: React.ReactNode;
  children?: RouteObject[];
}

export const chatModuleRoutes: RouteObject[] = [
  {
    path: '',
    element: <ChatModule />
  }
];

