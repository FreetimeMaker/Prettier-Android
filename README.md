# Prettier-Android

Format Kotlin (`.kt` and `.kts`) and Android XML (`.xml`) with one Prettier plugin.
Kotlin runs in-process via WebAssembly. No Java, Gradle, or external formatter
is required. The plugin works offline after npm installation.

## Setup

Requires Node.js 20 or later and Prettier 3.10.2 or later (within v3).
To try this repository locally, run `npm install` here and install this checkout
as a local npm dependency in your Android project.

Add the plugin to `.prettierrc.json`:

```json
{
    "plugins": ["prettier-android"]
}
```

```sh
npx prettier --write "**/*.{kt,kts,xml}"
```

Kotlin uses [Scalar Kotlin Formatter][kotlin] in `kotlinlang` style (four-space
indentation). It honors Prettier's `printWidth` and `endOfLine`, but does not
adjust Kotlin indentation based on `tabWidth` or `useTabs`.

XML uses [Prettier's XML plugin][xml] and defaults to strict whitespace handling
so mixed content such as `Hallo <b>Welt</b> !` retains its spacing. If you want
Prettier to reindent element-only XML more aggressively, set
`xmlWhitespaceSensitivity: "ignore"` in an override restricted to those files.
Avoid applying it to string resources with significant whitespace.

## Tests

Run `npm test` to check parser inference and Kotlin and XML formatting.

[kotlin]: https://www.npmjs.com/package/@scalar/kotlin-fmt
[xml]: https://github.com/prettier/plugin-xml
