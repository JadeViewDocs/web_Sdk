# JadeView Web SDK

The JavaScript and TypeScript SDK for JadeView 3.3 and later. It works with Vue, React, or plain JavaScript inside a compatible JadeView host.

- [Current runtime SDK: `jadeview`](packages/jadeview/README.md)
- [Legacy declarations: `jadeview-ipc-types`](packages/jadeview-ipc-types/README.md) for the old `window.jade` API.
- [Web SDK documentation](https://jade.run/sdks/web-sdk/quickstart)
- [Latest GitHub release](https://github.com/JadeViewDocs/web_Sdk/releases/latest) · [npm package](https://www.npmjs.com/package/jadeview)

## Install

Run `npm install jadeview`. For a local development build, pack the SDK from this repository:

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

Update the version in [the SDK package](packages/jadeview/package.json), then push a matching stable tag such as `v1.2.0`. The [release workflow](.github/workflows/release.yml) tests the SDK, verifies the tarball, and creates a GitHub Release with the package and an automatically generated changelog. A push to `main` tests and uploads the tarball without creating a release.

GitHub Releases do not require an npm account. npm publishing is disabled by default. To enable it after the first npm publication, configure [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) for organization `JadeViewDocs`, repository `web_Sdk`, and workflow `release.yml`, then set the GitHub Actions repository variable `PUBLISH_NPM=true`. The optional npm job does not block GitHub Releases.

## License

[MIT](LICENSE)
