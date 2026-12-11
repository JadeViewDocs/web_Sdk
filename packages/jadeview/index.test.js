import assert from "node:assert/strict";
import test from "node:test";
import * as sdk from "./index.js";
const { jade, createClient, dialog } = sdk;

test("uses the optional runtime bridge without a global API or an extra Promise", async () => {
  assert.equal(jade.isAvailable(), false);
  await assert.rejects(jade.invoke("ping"), { code: "JADEVIEW_RUNTIME_UNAVAILABLE" });
  globalThis.window = { __JADEVIEW_INTERNALS__: { version: 1, runtimeVersion: "3.3.0" } };
  await assert.rejects(jade.invoke("ping"), { code: "JADEVIEW_BRIDGE_INCOMPATIBLE" });
  assert.throws(() => jade.on("ping", () => {}), { code: "JADEVIEW_BRIDGE_INCOMPATIBLE" });

  const sent = [];
  const reply = Promise.resolve("pong");
  const unsubscribe = () => {};
  window.__JADEVIEW_INTERNALS__ = {
    version: 2,
    runtimeVersion: "3.3.0",
    capabilities: ["future-feature"],
    request(...request) {
      sent.push(request);
      return reply;
    },
    subscribe: () => unsubscribe,
  };
  try {
    assert.equal(window.jade, undefined);
    assert.equal(sdk.app, undefined);
    assert.equal(sdk.runtime, undefined);
    assert.equal(sdk.webview, undefined);
    assert.equal(typeof sdk.WebContentsView.getNavigationState, "function");
    assert.equal(sdk.on, undefined);
    assert.equal(sdk.invoke, undefined);
    assert.equal(sdk.supports, undefined);
    assert.equal(jade.isAvailable(), true);
    assert.equal(jade.invoke("ping"), reply);
    assert.equal(jade.on("answer", () => {}), unsubscribe);
    assert.equal(jade.supports("dialog"), false);
    await assert.rejects(dialog.showOpenDialog(), {
      code: "JADEVIEW_UNSUPPORTED_FEATURE",
      api: "dialog.showOpenDialog",
      capability: "dialog",
      runtimeVersion: "3.3.0",
    });
    assert.deepEqual(sent, [["ping", undefined, undefined]]);
  } finally {
    delete globalThis.window;
  }
});

test("an independent transport handles batch ordering, subscriptions and dialogs", async () => {
  let active = 0;
  let peak = 0;
  let listener;
  const calls = [];
  const client = createClient({
    capabilities: ["dialog"],
    async request(command, payload) {
      calls.push([command, payload]);
      active++;
      peak = Math.max(active, peak);
      try {
        await new Promise(resolve => setTimeout(resolve, payload % 3 || 0));
        return payload;
      } finally {
        active--;
      }
    },
    subscribe(name, callback) {
      assert.equal(name, "change");
      listener = callback;
      return () => { listener = undefined; };
    },
  });
  await assert.rejects(client.jade.invokeBatch([{command: "echo"}, null]), TypeError);
  assert.equal(calls.length, 0);
  const values = Array.from({length: 30}, (_, i) => i);
  assert.deepEqual(await client.jade.invokeBatch(values.map(payload => ({command: "echo", payload}))), values);
  assert.equal(peak, 8);
  assert.equal(client.jade.supports("dialog"), true);
  assert.deepEqual(await client.dialog.showOpenDialog(), {});
  assert.deepEqual(calls.at(-1), ["jade_dialog_result_show_open_dialog", {}]);
  await client.dialog.showErrorBox("Title", "Text");
  assert.deepEqual(calls.at(-1), ["jade_dialog_result_show_error_box", {title: "Title", content: "Text"}]);
  const off = client.jade.on("change", value => assert.equal(value, false));
  listener(false);
  off();
  assert.equal(listener, undefined);
});

test("frontend operations use individual capabilities", async () => {
  const calls = [];
  const client = createClient({
    capabilities: ["window.setTitle", "webview.setZoom", "window.stateEvents", "window.maximize", "window.unmaximize", "window.setProgressBar"],
    async request(command, payload) {
      calls.push([command, payload]);
      return true;
    },
    subscribeFrontend(name, callback) {
      assert.equal(name, "jadeview:window-state-changed");
      callback({ maximized: true });
      return () => {};
    },
  });
  await assert.rejects(createClient({}).JadeWindow.setProgressBar(null), {
    code: "JADEVIEW_UNSUPPORTED_FEATURE", capability: "window.setProgressBar",
  });
  await assert.rejects(client.jade.runtime.getInfo(), {
    code: "JADEVIEW_UNSUPPORTED_FEATURE",
    capability: "runtime.getInfo",
  });
  assert.throws(() => client.WebContentsView.onNavigationChanged(() => {}), {
    code: "JADEVIEW_UNSUPPORTED_FEATURE",
    capability: "webview.navigationEvents",
  });
  assert.equal(calls.length, 0);
  assert.equal(await client.JadeWindow.setTitle("JadeView"), true);
  assert.equal(await client.WebContentsView.setZoom(1.25), true);
  assert.equal(await client.JadeWindow.maximize(), true);
  assert.equal(await client.JadeWindow.unmaximize(), true);
  assert.equal(await client.JadeWindow.setProgressBar({ value: 42 }), true);
  assert.equal(await client.JadeWindow.setProgressBar(null), true);
  assert.deepEqual(calls, [
    ["jade_api.window.setTitle", { title: "JadeView" }],
    ["jade_api.webview.setZoom", { factor: 1.25 }],
    ["jade_api.window.maximize", undefined],
    ["jade_api.window.unmaximize", undefined],
    ["jade_api.window.setProgressBar", { value: 42 }],
    ["jade_api.window.setProgressBar", null],
  ]);
  assert.throws(() => client.jade.on("jadeview:window-state-changed", () => {}), /JadeWindow.onStateChanged/);
  assert.equal(client.events, undefined);
  assert.equal(client.window, undefined);
  assert.equal(client.jade.window, undefined);
  assert.equal(typeof sdk.JadeWindow.getState, "function");
  client.JadeWindow.onStateChanged(state => assert.equal(state.maximized, true))();
});
