# JadeView Web SDK

The JavaScript and TypeScript SDK for JadeView 3.3 and later. It works with Vue, React, or plain JavaScript inside a compatible JadeView host.

- [Current runtime SDK: `jadeview`](packages/jadeview/README.md)
- [Legacy declarations: `jadeview-ipc-types`](packages/jadeview-ipc-types/README.md) for the old `window.jade` API.
- [Web SDK documentation](https://jade.run/sdks/web-sdk/quickstart)

## Use a development build

Before the npm release, build a local package from this repository:

```sh
npm pack --workspace jadeview
```

In your frontend project, install the resulting `jadeview-1.0.0.tgz` with `npm install /path/to/jadeview-1.0.0.tgz`. For plain HTML or CDN examples, see the [SDK README](packages/jadeview/README.md).

```js
import { jade, JadeWindow, WebContentsView, dialog } from "jadeview";

const unsubscribe = jade.on("status-changed", status => console.log(status));
window.addEventListener("pagehide", unsubscribe, { once: true });

if (jade.supports("window.getState")) {
  console.log(await JadeWindow.getState());
}
```

`jade.on()` subscribes to host messages. JadeView events use their owning object, such as `JadeWindow.onStateChanged()` and `WebContentsView.onNavigationChanged()`. Importing the SDK does not install `window.jade`.

## Test

```sh
npm test
```

## Releases

Update the version in [the SDK package](packages/jadeview/package.json), then push a matching stable tag such as `v1.2.0`. The [Release Web SDK workflow](.github/workflows/release.yml) tests the SDK, packs and verifies the tarball, publishes it to npm, and creates a GitHub Release with generated notes. A push to `main` tests and uploads the tarball without publishing.

**First npm release:** Sign in to npm as a package maintainer and publish the exact `jadeview-1.0.0.tgz` from the `jadeview-npm-package` workflow artifact. Then configure [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) for organization `JadeViewDocs`, repository `web_Sdk`, and workflow `release.yml`. Enable `npm publish` for direct releases. Push `v1.0.0` to create the matching GitHub Release; the workflow verifies an already-published tarball rather than publishing it twice.

## License

MIT
