# Rebuilding Better I-Prof for Mozilla review

Use Linux with [Node.js](https://nodejs.org/en/download) 22.18 or later and npm.
The lockfile pins the build tools. Extract this archive into an empty directory.
From the directory containing `package.json`, run

```sh
npm ci
npm run build
```

Compare the submitted extension with the matching unsigned output.

| Distribution | Directory | ZIP in dist/ |
| --- | --- | --- |
| Listed on addons.mozilla.org | `dist/firefox-store/` | `better-i-prof-firefox-store.zip` |
| Self-distributed on La Forge | `dist/firefox/` | `better-i-prof-firefox.zip` |

Only the self-distributed build includes a manual update check and a Firefox
update URL. The two builds have different add-on IDs. No keys, signing or
publishing steps are needed to reproduce either build.

The extension styles authenticated French I-Prof pages. Open `dist/demo.html`
to explore the interface offline using fictional data. This demo embeds the
same styling code and runs independently of the installed extension.
