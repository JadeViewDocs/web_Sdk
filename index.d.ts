// JadeView v2 Frontend API
// Scope:
// - JavaScript-API
// - dialog-frontend-api
// - window-styling (no JS types, only frontend API relevant structures)

// ======================== Invoke Options ========================

export interface InvokeOptions {
  /** 超时时间（毫秒），不设置则使用默认超时 */
  timeout?: number;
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
  showOpenDialog(options: OpenDialogOptions): Promise<OpenDialogResult>;

  showSaveDialog(options: SaveDialogOptions): Promise<SaveDialogResult>;

  showMessageBox(options: MessageBoxOptions): Promise<MessageBoxResult>;

  showErrorBox(title: string, content: string): Promise<void>;
}

// ======================== Main API ========================

/**
 * JadeView Frontend API
 */
export interface JadeAPI {
  /**
   * 调用宿主方法
   */
  invoke<T = unknown>(
    command: string,
    payload?: unknown,
    options?: InvokeOptions
  ): Promise<T>;

  /**
   * 自定义消息通道（开发者自定义，不属于框架事件系统）
   */
  on(eventName: string, callback: (payload: unknown) => void): () => void;

  /**
   * 对话框 API
   */
  dialog: DialogAPI;
}

// ======================== Global ========================

declare global {
  const jade: JadeAPI;

  interface Window {
    jade: JadeAPI;
  }
}

export type { JadeAPI };