export interface InvokeOptions {
  /** 超时时间（毫秒），不设置则使用默认超时 */
  timeout?: number;
}

/**
 * invokeBatch 命令项
 */
export interface InvokeBatchItem {
  /** 命令名称 */
  command: string;
  /** 传递给宿主的数据 */
  payload?: unknown;
  /** 调用选项 */
  options?: InvokeOptions;
}

// ======================== Dialog API ========================

export interface FileFilter {
  name: string;
  extensions: string[];
}

export type DialogProperty =
  | 'openFile'
  | 'openDirectory'
  | 'multiSelections'
  | 'showHiddenFiles'
  | 'promptToCreate'
  | (string & {});

export interface OpenDialogOptions {
  title?: string;
  defaultPath?: string;
  buttonLabel?: string;
  filters?: FileFilter[];
  properties?: DialogProperty[];
  blocking?: boolean;
}

export interface SaveDialogOptions {
  title?: string;
  defaultPath?: string;
  buttonLabel?: string;
  filters?: FileFilter[];
  blocking?: boolean;
}

export type MessageBoxType =
  | 'none'
  | 'info'
  | 'error'
  | 'warning'
  | 'question';

export interface MessageBoxOptions {
  title?: string;
  message?: string;
  detail?: string;
  buttons?: string[];
  defaultId?: number;
  cancelId?: number;
  type?: MessageBoxType;
  blocking?: boolean;
}

export interface OpenDialogResult {
  canceled: boolean;
  filePaths: string[];
}

export interface SaveDialogResult {
  canceled: boolean;
  filePath?: string;
}

export interface MessageBoxResult {
  response: number;
}

/**
 * Dialog API（严格对齐文档）
 */
export interface DialogAPI {
  showOpenDialog(options?: OpenDialogOptions): Promise<OpenDialogResult>;

  showSaveDialog(options?: SaveDialogOptions): Promise<SaveDialogResult>;

  showMessageBox(options?: MessageBoxOptions): Promise<MessageBoxResult>;

  showErrorBox(title: string, content: string): Promise<void>;
}

export interface JadeTransport {
  readonly capabilities?: readonly string[];
  readonly runtimeVersion?: string;
  request(command: string, payload?: unknown, options?: InvokeOptions): Promise<unknown>;
  subscribe(name: string, callback: (payload: unknown) => void): () => void;
  subscribeFrontend?(name: keyof JadeFrontendEvents, callback: (payload: unknown) => void): () => void;
}

export interface WindowState {
  /** 外框位置和尺寸使用逻辑像素。无法获取屏幕位置时，x 和 y 为 null。 */
  x: number | null;
  y: number | null;
  width: number;
  height: number;
  focused: boolean;
  visible: boolean;
  minimized: boolean;
  maximized: boolean;
  fullscreen: boolean;
}

export type TaskbarProgress =
  | { mode?: "normal" | "paused" | "error"; value: number }
  | { mode: "indeterminate"; value?: number };

export interface WindowAPI {
  onStateChanged(callback: (state: WindowState) => void): () => void;
  getState(): Promise<WindowState>;
  /** 传空字符串恢复跟随默认页面的标题。 */
  setTitle(title: string): Promise<boolean>;
  minimize(): Promise<boolean>;
  toggleMaximize(): Promise<boolean>;
  maximize(): Promise<boolean>;
  unmaximize(): Promise<boolean>;
  /** Windows taskbar only; pass null to clear. */
  setProgressBar(progress: TaskbarProgress | null): Promise<boolean>;
  /** 允许宿主拦截关闭。关闭可能销毁等待结果的文档。 */
  close(): Promise<boolean>;
}

export interface NavigationState {
  url: string;
  canGoBack: boolean;
  canGoForward: boolean;
}

export interface WebContentsViewAPI {
  onNavigationChanged(callback: (state: NavigationState) => void): () => void;
  getNavigationState(): Promise<NavigationState>;
  goBack(): Promise<boolean>;
  goForward(): Promise<boolean>;
  reload(): Promise<boolean>;
  /** 缩放倍数，范围为 0.25 至 5，1 为原始大小。 */
  setZoom(factor: number): Promise<boolean>;
}

export interface RuntimeInfo {
  jadeviewVersion: string;
  webviewVersion: string | null;
  platform: 'windows' | 'linux';
}

export interface RuntimeAPI {
  getInfo(): Promise<RuntimeInfo>;
}

export interface JadeFrontendEvents {
  'jadeview:window-state-changed': WindowState;
  'jadeview:webview-navigation-changed': NavigationState;
}

export interface JadeAPI {
  runtime: RuntimeAPI;
  invoke<T = unknown>(command: string, payload?: unknown, options?: InvokeOptions): Promise<T>;
  invokeBatch(commands: readonly InvokeBatchItem[]): Promise<unknown[]>;
  on<T = unknown>(name: string, callback: (payload: T) => void): () => void;
  supports(capability: string): boolean;
  isAvailable(): boolean;
}

export interface JadeClient {
  dialog: DialogAPI;
  jade: JadeAPI;
  JadeWindow: WindowAPI;
  WebContentsView: WebContentsViewAPI;
}

export class JadeViewError extends Error {
  readonly code: string;
  readonly api?: string;
  readonly capability?: string;
  readonly runtimeVersion?: string;
}

export function createClient(transport: JadeTransport): JadeClient;
export const dialog: DialogAPI;
export const jade: JadeAPI;
export const JadeWindow: WindowAPI;
export const WebContentsView: WebContentsViewAPI;
