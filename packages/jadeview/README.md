# JadeView JavaScript SDK

`jadeview` is a framework-independent ESM package for JadeView 3.3 and later.

## Vue, React, and other bundled apps

Install the SDK from npm:

```sh
npm install jadeview
```

```js
import { jade } from "jadeview";

const unsubscribe = jade.on("status-changed", renderStatus);
renderStatus(await jade.invoke("get-status"));
window.addEventListener("pagehide", unsubscribe, { once: true });
```

For React and Vue, dispose of subscriptions in the component's normal cleanup hook.

## Plain HTML and JavaScript

Import the ES module from jsDelivr. The example uses `@latest` to follow npm’s latest release. For production, replace `@latest` with the exact version you tested.

```html
<button id="query">Query status</button>
<output id="result"></output>
<script type="module">
  import { jade } from "https://cdn.jsdelivr.net/npm/jadeview@latest/index.js";

  document.querySelector("#query").addEventListener("click", async () => {
    const status = await jade.invoke("get-status");
    document.querySelector("#result").textContent = JSON.stringify(status);
  });
</script>
```

In mainland China, the [npmmirror](https://npmmirror.com/) URL is `https://registry.npmmirror.com/jadeview/latest/files/index.js` after synchronization. For offline use, copy `index.js`, `menu.js`, and `menu-icons.js` into the same local directory and import its `index.js`.

The runtime must provide the JadeView bridge. The SDK does not install a `window.jade` global. Use `createClient(transport)` with a custom transport in other hosts or frontend tests. SDK capabilities can be checked with `jade.supports()`, for example `jade.supports("dialog")`.

## Current window and WebView

```js
import { JadeWindow, jade, WebContentsView } from "jadeview";

if (jade.supports("window.getState")) console.log(await JadeWindow.getState());
if (jade.supports("window.stateEvents")) {
  const off = JadeWindow.onStateChanged(state => console.log(state.maximized));
  window.addEventListener("pagehide", off, { once: true });
}
if (jade.supports("webview.setZoom")) await WebContentsView.setZoom(1.25);
if (jade.supports("runtime.getInfo")) console.log(await jade.runtime.getInfo());
```

`JadeWindow` controls the current window and provides `getState`, `setTitle`, `minimize`, `maximize`, `unmaximize`, `toggleMaximize`, and `close`. On Windows, `setProgressBar({ value: 42 })` shows taskbar progress and `setProgressBar(null)` clears it. Check each added capability with `jade.supports()` before calling it on an older runtime. The current WebView provides `getNavigationState`, `goBack`, `goForward`, `reload`, and `setZoom`. Use `WebContentsView.onNavigationChanged(callback)` for navigation state in the current document. The first listener receives the initial state and subsequent updates. The `dialog` export provides native dialogs.

Native window, WebView, and runtime operations require a top-level document on the app origin or an origin explicitly allowed by the host. Each operation has its own capability, such as `webview.setZoom`. `jade.invoke` and `jade.invokeBatch` call application commands registered with `register_ipc_handler`. Use `jade.on` only for messages sent with `send_ipc_message`. Use the owning object for built-in notifications: `JadeWindow.onStateChanged()` and `WebContentsView.onNavigationChanged()`.

## Native menus

```js
import { Menu, WebContentsView } from "jadeview";

const menu = Menu.buildFromTemplate([
  { label: "Refresh", icon: document.querySelector("svg") ?? undefined,
    click: () => WebContentsView.reload() },
  { type: "separator" },
  { role: "copy" },
]);
await WebContentsView.setContextMenu(menu);
```

Call `menu.popup({ x, y })` for a one-off popup, or `JadeWindow.setMenu(menu)` for a window
menu bar whose top-level entries are submenus. An icon can be an app-local image URL,
an `SVGSVGElement`, or a glyph with an optional fallback image. SVG icons are rasterized
and cached. Call `menu.prepare()` to preload icons before a popup and `menu.dispose()`
when the component no longer needs the menu. Navigation frees the document's menus.
Check `jade.supports("menu.popup")`, `"window.setMenu"`, or `"webview.setContextMenu"`
when supporting older JadeView runtimes.

## Source and license

[GitHub repository](https://github.com/JadeViewDocs/web_Sdk) · [Latest release](https://github.com/JadeViewDocs/web_Sdk/releases/latest) · [MIT License](https://github.com/JadeViewDocs/web_Sdk/blob/main/LICENSE)
