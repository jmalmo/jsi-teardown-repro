# jsi-teardown-repro

Minimal reproducible example for [expo/expo#47454](https://github.com/expo/expo/issues/47454):
`EXC_BAD_ACCESS` in `facebook::jsi::Pointer::~Pointer` when the last reference to an
expo-modules `JavaScriptPromise` is dropped off the JS thread, or after
`Updates.reloadAsync()` destroyed the runtime.

Proposed fix: [expo/expo#47450](https://github.com/expo/expo/pull/47450).

## What it does

`App.tsx` fires 30 `fetch` calls (on SDK 57 global fetch is `expo/fetch`) plus 30
`expo-file-system/legacy` downloads, then calls `Updates.reloadAsync()` 150ms later
while they are in flight. The native completion handlers release their captured
`JavaScriptPromise` after the Hermes runtime is gone.

## Repro steps

1. `npm install`
2. Put your own EAS `projectId` / `updates.url` into `app.json` (`reloadAsync`
   needs expo-updates enabled; any channel works)
3. Build **Release** to a physical device:
   `npx expo run:ios --configuration Release` (or an EAS preview build)
4. Tap **"Reload with in-flight work"** repeatedly

Within a few attempts the app dies with:

```
EXC_BAD_ACCESS
...
at closure in AsyncFunctionDefinition.call
at (anonymous namespace)::destroyGenericBox
at JavaScriptPromise (<compiler-generated>)
at facebook::jsi::Object::~Object (jsi.h:1154)
at facebook::jsi::Object::~Object (jsi.h:1154)
at facebook::jsi::Pointer::~Pointer (jsi.h:833)
```

Created with `npx create-expo-app --template blank-typescript` (SDK 57) +
`npx expo install expo-updates expo-file-system`; the only edited files are
`App.tsx`, `app.json`, and this README.
