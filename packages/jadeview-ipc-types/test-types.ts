import type {
  JadeAPI,
  InvokeOptions,
  InvokeBatchItem,
  DialogAPI,
  OpenDialogOptions,
  SaveDialogOptions,
  MessageBoxOptions,
  MessageBoxType,
  OpenDialogResult,
  SaveDialogResult,
  MessageBoxResult,
  FileFilter,
  DialogProperty,
} from './index';

// 测试 jade.invoke
const r1: Promise<unknown> = jade.invoke('message', { data: 'test' });
const r2: Promise<string> = jade.invoke<string>('message', 'hello');
const r3: Promise<unknown> = jade.invoke('message', { data: 'test' }, { timeout: 5000 });

// 测试 jade.invokeBatch
const batch1: Promise<unknown[]> = jade.invokeBatch([
  { command: 'get_init_path' },
  { command: 'get_version' },
]);
const batch2: Promise<unknown[]> = jade.invokeBatch([
  { command: 'get_init_path' },
  { command: 'open_module', payload: { name: 'settings' } },
  { command: 'slow_cmd', options: { timeout: 10000 } },
]);

// 测试 jade.on
const off1: () => void = jade.on('window-state-changed', (payload) => {
  console.log(payload);
});
const off2: () => void = jade.on('my-custom-event', (payload) => {
  console.log(payload);
});

// 测试 jade.dialog
const openResult: Promise<OpenDialogResult> = jade.dialog.showOpenDialog({
  title: '选择文件',
  properties: ['openFile', 'multiSelections'],
  filters: [{ name: 'Images', extensions: ['jpg', 'png'] }],
});
const saveResult: Promise<SaveDialogResult> = jade.dialog.showSaveDialog({
  title: '保存文件',
  defaultPath: 'document.txt',
});
const msgResult: Promise<MessageBoxResult> = jade.dialog.showMessageBox({
  message: '确定吗？',
  buttons: ['确定', '取消'],
  type: 'warning',
});
const errResult: Promise<void> = jade.dialog.showErrorBox('错误', '操作失败');

// 测试 window.jade（非可选）
const jadeFromWindow: JadeAPI = window.jade;

// 测试类型导入
const opts: InvokeOptions = { timeout: 3000 };
const item: InvokeBatchItem = { command: 'test', payload: { key: 'val' }, options: opts };
const dp: DialogProperty = 'openFile';
const dpCustom: DialogProperty = 'futureProperty';
const mt: MessageBoxType = 'warning';
const ff: FileFilter = { name: 'All', extensions: ['*'] };
