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
  /** Pass null to restore the host window menu. Requires the main WebView. */
  setMenu(menu: Menu | null): Promise<void>;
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
  /** Pass null to restore the host or default WebView context menu. */
  setContextMenu(menu: Menu | null): Promise<void>;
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
  'jadeview:menu': { menuId: string; revision: number } & (
    | { type: 'select'; item: NativeMenuSelection }
    | { type: 'closed'; session: number; result:
        | { type: 'selected'; item: NativeMenuSelection }
        | Extract<PopupResult, { type: 'dismissed' }> }
  );
}

interface NativeMenuSelection {
  id: string;
  checked: boolean | null;
}

export type MenuImage = string | SVGSVGElement;

export interface MenuGlyph {
  type: 'glyph';
  codePoint: number;
  /** In-app font URL. Omit for the default Windows icon font. */
  fontSrc?: string;
  fallback?: MenuImage;
}

export type MenuIcon = MenuImage | MenuGlyph;
export type MenuItemType = 'normal' | 'submenu' | 'separator' | 'checkbox' | 'radio';
export type MenuRole = 'undo' | 'redo' | 'cut' | 'copy' | 'paste' | 'pasteAndMatchStyle'
  | 'delete' | 'selectAll' | 'back' | 'forward' | 'reload' | 'forceReload' | 'print'
  | 'toggleDevTools' | 'inspectElement' | 'viewSource' | 'resetZoom' | 'zoomIn' | 'zoomOut'
  | 'toggleFullscreen' | 'minimize' | 'saveAs' | 'openLinkInNewWindow' | 'saveLinkAs'
  | 'copyLink' | 'copyLinkToHighlight' | 'saveImageAs' | 'copyImage' | 'copyImageAddress'
  | 'magnifyImage' | 'share' | 'saveMediaAs' | 'toggleMediaControls' | 'emoji';

export interface MenuItem {
  readonly id: string;
  readonly label: string;
  readonly type: MenuItemType;
  readonly role?: string;
  readonly enabled: boolean;
  readonly visible: boolean;
  readonly checked: boolean;
}

export interface MenuItemConstructorOptions {
  id?: string;
  type?: MenuItemType;
  label?: string;
  role?: MenuRole;
  enabled?: boolean;
  visible?: boolean;
  checked?: boolean;
  icon?: MenuIcon;
  submenu?: Menu | readonly MenuItemConstructorOptions[];
  click?: (item: MenuItem) => void | Promise<unknown>;
}

export type PopupOptions = { signal?: AbortSignal } & (
  { x: number; y: number } | { x?: never; y?: never }
);

export type PopupResult =
  | { type: 'selected'; item: MenuItem }
  | { type: 'dismissed'; reason: 'cancelled' | 'aborted' | 'replaced' | 'closed' };

export class Menu {
  private constructor();
  static buildFromTemplate(template: readonly MenuItemConstructorOptions[]): Menu;
  readonly items: readonly MenuItem[];
  getMenuItemById(id: string): MenuItem | null;
  prepare(): Promise<void>;
  /** Coordinates, if given, are relative to the current WebView in CSS pixels. */
  popup(options?: PopupOptions): Promise<PopupResult>;
  closePopup(): Promise<void>;
  update(template: readonly MenuItemConstructorOptions[]): Promise<void>;
  dispose(): Promise<void>;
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
  Menu: typeof Menu;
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
