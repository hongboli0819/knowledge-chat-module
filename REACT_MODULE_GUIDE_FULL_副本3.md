## React + TypeScript 单元模块开发与合并集成通用指南（可直接落地）

> 目标：使用 React + TypeScript 开发“可插拔、可独立运行、可被宿主快速集成”的功能模块。本文给出从工程规范、API 设计、构建产物、样式隔离、路由、状态、网络、性能、测试、发布到落地集成的完整规范与清单，确保后续任何模块在最少改造下被快速合并。

---

### 适用范围
- 技术栈：React 18 + TypeScript 5
- 构建工具推荐：Vite（库模式）或 tsup（更轻）、亦可用 Rollup
- 模块交付形态：NPM 包（首选）/ UMD 资产包 / Web Component 包装 / Module Federation 微前端
- 宿主应用：任意 React 应用（CRA/Vite/Next 等），或非 React 应用（通过 Web Component/iframe）

---

## 1. 集成复杂度的来源与对策（必须提前规避）

- 构建与运行时冲突：
  - 问题：双重打包、polyfill、别名、NODE_ENV、BROWSERSLIST、ES 目标不一致，导致运行时异常或包体积膨胀。
  - 对策：模块以“库”模式产出 ESM + CJS + 类型文件，不内置 polyfill，不注入全局变量，明确 `peerDependencies`。

- React 实例重复：
  - 问题：宿主和模块各自打包 React，导致 Hooks 失效（Invalid hook call）。
  - 对策：将 `react`/`react-dom` 置于 `peerDependencies`，并标记为 external（打包不包含）。

- 路由系统冲突：
  - 问题：模块内部创建 `BrowserRouter` 或与宿主路由策略冲突。
  - 对策：模块不创建顶层 Router，仅导出 Route 配置/入口组件，支持 `basePath`。

- 全局样式污染：
  - 问题：Reset、通用类名、:root 变量覆盖宿主。
  - 对策：必须使用 CSS Modules 或样式前缀；禁止引入全局 reset；支持主题注入。

- 全局状态/单例：
  - 问题：模块持有不可控全局单例（Redux store、EventBus），导致多实例冲突。
  - 对策：通过 `createXxxProvider` 工厂向下传递，或由宿主注入 store/adapter。

- API/环境依赖硬编码：
  - 问题：写死 `http://localhost:3001`、环境变量名冲突。
  - 对策：统一从 `props`/adapter 注入 API 客户端或 `baseUrl`；禁止硬编码。

- 资源与路径：
  - 问题：打包后静态资源 publicPath 不正确，图片/字体 404。
  - 对策：使用相对路径或由宿主注入 `assetBaseUrl`，避免假设部署路径。

- 类型与构建产物：
  - 问题：未产出 `.d.ts`、副作用声明不当影响 tree-shaking。
  - 对策：产出 `types`，在 `package.json` 标注 `sideEffects`；公共 API 类型固定。

- 版本与依赖：
  - 问题：react-router、zod、date 库等版本不一致导致行为差异。
  - 对策：关键库尽量 `peerDependencies`，版本区间与宿主对齐。

---

## 2. 模块工程模板（推荐）

文件结构：

```
my-module/
  ├─ src/
  │  ├─ index.ts                 # 库入口（export 组件、hooks、类型）
  │  ├─ ModuleRoot.tsx           # 主组件（无 Router）
  │  ├─ routes.tsx               # 可选：导出 RouteObject[]
  │  ├─ adapters/                # 与宿主对接的接口定义（API、日志、鉴权）
  │  ├─ components/              # 内部组件（CSS Modules）
  │  ├─ hooks/                   # 纯函数 hooks（不依赖全局单例）
  │  ├─ styles/                  # *.module.css / tokens.ts
  │  └─ types/                   # 公共类型定义
  ├─ tests/                      # 单元 + 合同测试（验证公共 API）
  ├─ demo/                       # 独立可运行的演示（vite dev）
  ├─ package.json
  ├─ tsconfig.json
  ├─ tsconfig.build.json
  ├─ vite.config.ts / tsup.config.ts
  └─ README.md
```

示例 `package.json`（tsup 方案）：

```json
{
  "name": "@org/my-module",
  "version": "0.1.0",
  "type": "module",
  "main": "dist/index.cjs",
  "module": "dist/index.mjs",
  "types": "dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs"
    }
  },
  "sideEffects": false,
  "peerDependencies": {
    "react": ">=18.2.0",
    "react-dom": ">=18.2.0"
  },
  "dependencies": {
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "tsup": "^8.0.1",
    "@types/react": "^18.2.66",
    "@types/react-dom": "^18.2.22",
    "vitest": "^2.0.0",
    "@testing-library/react": "^14.2.1"
  },
  "scripts": {
    "dev": "vite",
    "build": "tsup src/index.ts --dts --format esm,cjs --sourcemap --clean --external react,react-dom",
    "test": "vitest run",
    "lint": "eslint ."
  }
}
```

最小 `tsconfig.build.json`：

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "declaration": true,
    "emitDeclarationOnly": false,
    "outDir": "dist",
    "rootDir": "src",
    "module": "ESNext",
    "target": "ES2020",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": false
  },
  "include": ["src"]
}
```

---

## 3. 公共 API 设计规范（强约束）

模块入口 `src/index.ts` 必须只导出“无副作用”的 API：

```ts
// src/types/public.ts
export interface ModuleConfig {
  basePath?: string;               // 宿主挂载路径前缀，如 "/assets"
  assetBaseUrl?: string;           // 静态资源前缀
  i18n?: { t: (key: string) => string };
  theme?: Record<string, string>;  // 主题 token 注入
  adapters?: {
    api?: ApiClient;               // 宿主注入的 API 客户端
    logger?: Logger;
    auth?: AuthAdapter;
  };
}

export interface ApiClient {
  get<T>(url: string, init?: RequestInit): Promise<T>;
  post<T>(url: string, body?: unknown, init?: RequestInit): Promise<T>;
}

export interface Logger {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

export interface ModuleProps {
  config?: ModuleConfig;
  onEvent?: (event: { type: string; payload?: unknown }) => void; // 向宿主上报事件
}
```

导出形态：

```ts
// src/index.ts
export { ModuleRoot } from './ModuleRoot';         // 主组件（不创建 Router）
export { moduleRoutes } from './routes';           // 可选：RouteObject[]，由宿主挂载
export type { ModuleProps, ModuleConfig, ApiClient } from './types/public';

// 可选：适配器工厂（将全局单例变为可注入）
export { createModuleProvider } from './provider';
```

主组件约束：

```tsx
// src/ModuleRoot.tsx
import React from 'react';
import styles from './styles/root.module.css';
import type { ModuleProps } from './types/public';

export const ModuleRoot: React.FC<ModuleProps> = ({ config, onEvent }) => {
  // 不创建 BrowserRouter；支持 basePath 资源前缀；使用 CSS Modules
  return (
    <div className={styles.container} data-module="my-module">
      <h2>My Module</h2>
      {/* 业务内容 */}
    </div>
  );
};
```

路由导出约束（可选）：

```tsx
// src/routes.tsx
import type { RouteObject } from 'react-router-dom';
import { ModuleRoot } from './ModuleRoot';

export const moduleRoutes: RouteObject[] = [
  { path: '', element: <ModuleRoot /> },           // /assets -> ModuleRoot
  { path: 'detail/:id', element: <ModuleRoot /> }, // /assets/detail/123
];
```

---

## 4. 样式与主题（强约束）

- 使用 CSS Modules：`*.module.css`，禁止全局 reset，禁止覆盖 `body`, `html`, `*`。
- 类名前缀：建议 `mm-` 或模块名缩写，防止与宿主冲突。
- 主题：通过 `config.theme` 注入 token，或暴露 `:where([data-theme="dark"])` 层级选择器。
- 图标与字体：打包为可选资产，由 `assetBaseUrl` 前缀或由宿主统一注入。

示例：

```css
/* src/styles/root.module.css */
.container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mm-button {
  border-radius: 2px;
}
```

---

## 5. 路由与导航（强约束）

- 模块不创建顶层 `BrowserRouter`；不依赖 URL 重写。
- 导出 `moduleRoutes` 或仅导出根组件，交由宿主在其路由树挂载。
- 支持 `basePath` 用于内部链接拼接（由宿主传入）。

---

## 6. 状态管理（强约束）

- 禁止隐式全局单例（例如在模块文件顶层创建全局 store）。
- 如需全局状态，提供 `createModuleProvider(config)` 工厂，由宿主在路由挂载处包裹。
- 推荐局部 `useReducer` + Context；Redux/ Zustand 作为可选 peer（由宿主注入）。

示例：

```tsx
// src/provider.tsx
import React, { createContext, useContext, useMemo, useReducer } from 'react';

interface State { count: number }
type Action = { type: 'inc' } | { type: 'dec' };

const Ctx = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'inc': return { count: state.count + 1 };
    case 'dec': return { count: state.count - 1 };
    default: return state;
  }
}

export function createModuleProvider() {
  return function ModuleProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(reducer, { count: 0 });
    const value = useMemo(() => ({ state, dispatch }), [state]);
    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
  };
}

export function useModuleState() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useModuleState must be used within ModuleProvider');
  return ctx;
}
```

---

## 7. 网络与环境（强约束）

- 禁止硬编码 API 根路径；通过 `config.adapters.api` 或 `config.basePath` 注入。
- 对错误处理、日志统一由 `adapters.logger` 代理，便于宿主接管。

接口示例：

```ts
// src/adapters/api.ts
import type { ApiClient } from '../types/public';

export function createAssetsApi(client: ApiClient) {
  return {
    list: () => client.get<{ items: unknown[] }>(`/api/assets`),
    detail: (id: string) => client.get(`/api/assets/${id}`),
  };
}
```

---

## 8. 错误边界与可观测性

- 必须在导出组件外层提供 Error Boundary（或导出供宿主包裹）。
- 记录关键信息（渲染失败、数据请求失败）到 `adapters.logger`。

```tsx
export class ModuleErrorBoundary extends React.Component<React.PropsWithChildren> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: unknown) { /* 上报到 logger */ }
  render() { return this.state.hasError ? <div>模块加载失败</div> : this.props.children; }
}
```

---

## 9. 性能与体积

- 避免重依赖（moment、lodash 全量）。优先 dayjs、lodash-es 按需。
- 默认导出可被 tree-shaking；`package.json` 声明 `sideEffects`。
- 代码分割：对大组件提供 `lazy()` 入口；列表使用虚拟滚动；图片/媒体懒加载。

---

## 10. 测试与契约

- 单元测试：核心逻辑、hooks、边界条件。
- 合同测试（Contract Tests）：验证公共 API 签名与行为稳定（导出名称、类型、事件）。
- Demo 应用：可本地跑通（`npm run dev`）以模拟宿主注入。

---

## 11. 构建与产物要求（强约束）

- 产出：`dist/index.mjs`、`dist/index.cjs`、`dist/index.d.ts`。
- external：`react`, `react-dom`、宿主明确注入的三方库（可选）。
- CSS：打包为独立文件或通过 CSS Modules 内联；避免全局样式泄漏。
- SourceMap：开启方便定位问题。

`tsup` 构建配置（等效于 `package.json` 脚本中 inline 配置）：

```ts
// tsup.config.ts（可选写法）
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['react', 'react-dom'],
  treeshake: true,
  splitting: false
});
```

---

## 12. 发布与版本（SemVer）

- 遵循语义化版本：BREAKING/MINOR/PATCH。
- `peerDependencies` 范围与宿主对齐（如 React 18）。
- 使用 Changesets/Release Please 自动化变更日志与发版。

---

## 13. 宿主集成方式（四选一或混合）

### 13.1 作为 NPM 包直接集成（推荐）

宿主侧：

```tsx
// host/routes.tsx
import { lazy } from 'react';

const AssetsModule = lazy(() => import('@org/my-module').then(m => ({ default: m.ModuleRoot })));

// 使用 React Router v6
<Route path="/assets/*" element={<AssetsModule />} />
```

注入适配器：

```tsx
import { ModuleRoot } from '@org/my-module';

const api = {
  get: (url: string) => fetch(url).then(r => r.json()),
  post: (url: string, body?: unknown) => fetch(url, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json())
};

<ModuleRoot config={{ basePath: '/assets', adapters: { api } }} />
```

### 13.2 Web Component 包装（跨框架/降耦）

```ts
// wc.ts（模块内可选提供）
import React from 'react';
import ReactDOM from 'react-dom/client';
import { ModuleRoot } from './ModuleRoot';

class MyModuleElement extends HTMLElement {
  private root?: ReactDOM.Root;
  connectedCallback() {
    this.root = ReactDOM.createRoot(this);
    this.root.render(<ModuleRoot />);
  }
  disconnectedCallback() { this.root?.unmount(); }
}
customElements.define('my-module', MyModuleElement);
```

### 13.3 Module Federation（微前端）
- 在宿主与远程应用共享 `react`, `react-dom`；导出远程模块入口；适合大型团队独立部署。

### 13.4 iframe（快速落地/强隔离）
- 适合短期整合或第三方应用；通过 `postMessage` 通信；但 SEO、样式一致性受限。

---

## 14. 常见问题速查

- Invalid hook call：重复 React 实例 → 确保 `peerDependencies` 与 external。
- CSS 污染：全局选择器/Reset → 全面改为 CSS Modules/前缀。
- 路由 404：模块内部使用 `BrowserRouter` → 移除，改导出路由。
- 资源 404：构建 publicPath 与部署路径不符 → 使用相对路径或注入 `assetBaseUrl`。
- 包体过大：未 tree-shaking / 引入全量库 → 开启 `sideEffects:false`，替换轻量库。
- 类型缺失：未产出 d.ts → 开启声明输出，校验 `types` 字段。
- 环境变量冲突：REACT_APP_* 重名 → 模块避免读取全局 env，统一从 `config` 注入。

---

## 15. 提交与验收清单（复制即用）

开发前（对齐约束）：
- [ ] React/TS 版本与宿主一致
- [ ] 依赖归类：react 等放入 `peerDependencies`
- [ ] 选择构建工具：Vite 库模式 / tsup / Rollup

开发中（强约束）：
- [ ] 不创建顶层 Router
- [ ] 不硬编码 API/环境
- [ ] 仅导出无副作用 API
- [ ] CSS Modules + 类名前缀
- [ ] 状态通过 Provider 工厂或 props 注入

交付前（质量门）：
- [ ] `dist` 产出：esm/cjs/types/sourcemap
- [ ] `sideEffects:false` 可 tree-shaking
- [ ] Demo 跑通（模拟宿主注入）
- [ ] 单元/合同测试通过
- [ ] README：安装、使用、API、示例

集成时（宿主侧）：
- [ ] 安装依赖并对齐 peer 版本
- [ ] 在路由树挂载模块入口/路由表
- [ ] 注入 API/日志/鉴权适配器
- [ ] 验证主题/样式一致性

---

## 16. 快速起步模板（拷贝可用）

```ts
// src/index.ts
export { ModuleRoot } from './ModuleRoot';
export { moduleRoutes } from './routes';
export type { ModuleProps, ModuleConfig, ApiClient } from './types/public';
```

```tsx
// src/ModuleRoot.tsx
import React from 'react';
import type { ModuleProps } from './types/public';

export const ModuleRoot: React.FC<ModuleProps> = ({ config, onEvent }) => {
  return <div data-module="my-module">Hello Module</div>;
};
```

```tsx
// src/routes.tsx
import type { RouteObject } from 'react-router-dom';
import { ModuleRoot } from './ModuleRoot';

export const moduleRoutes: RouteObject[] = [
  { path: '', element: <ModuleRoot /> }
];
```

```ts
// src/types/public.ts
export interface ApiClient {
  get<T>(url: string, init?: RequestInit): Promise<T>;
  post<T>(url: string, body?: unknown, init?: RequestInit): Promise<T>;
}

export interface ModuleConfig {
  basePath?: string;
  assetBaseUrl?: string;
  adapters?: { api?: ApiClient };
}

export interface ModuleProps { config?: ModuleConfig }
```

---

## 17. 结语
遵循本指南可显著降低后续合并成本：模块在工程上“像库”、在运行时“无副作用”、在 API 上“可注入可替换”。无论最终采用 Monorepo、微前端或 NPM 包模式，都能在 4–8 小时内完成一次平滑集成。


---

## 18. 新规则与交付要求（Demo + 集成文档）

为保证每个单元功能既可独立验证、又能快速被宿主集成，新增以下强制要求：

- Demo 前端（必须）
  - 在模块内提供 `demo/`（Vite）用于本地验证组件与能力。
  - Demo 指向模块独立后端或 mock，前后端联调可一键启动。
  - 提供上传/交互/回归的最小可用页面，覆盖核心 happy path。

- 集成文档（必须）
  - 在模块根目录提供 `INTEGRATION.md`：
    - 功能概述与边界
    - 独立运行步骤（后端端口、CORS、依赖、配置）
    - 前端组件集成（React，用法、props、事件、样式）
    - Headless 集成（API 适配器或 HTTP 接口，类型与示例）
    - 端到端示例（curl/代码片段）
    - 常见问题与排障（CORS/编码/磁盘/依赖）

- 运行与配置
  - 独立后端优先（Express）：默认 `server/` + `config.json`（含 `paths.uploads/outputs/temp`）。
  - 必须开启 CORS，允许 Demo/宿主跨域调用。
  - 路径相对化，避免依赖工作目录差异导致 ENOENT。

- 质量门
  - Demo 能独立完成完整流程。
  - 文档完整、准确、可独立按文档跑通。
  - 组件与 Headless 两条路径均可用。


