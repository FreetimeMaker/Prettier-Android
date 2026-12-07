# Prettier-Android

Format Android and Kotlin Multiplatform project files with one Prettier plugin.
Kotlin runs in-process via WebAssembly. No JVM, Gradle, or external formatter
is required. The plugin works offline after npm installation.

- Kotlin (`.kt`, `.kts`), including Compose and Gradle Kotlin DSL.
- Java (`.java`) and Gradle Groovy DSL (`.gradle`, `.groovy`).
- Android manifests and resources (`.xml`) and XML-based iOS files (`.plist`,
  `.entitlements`, `.xcprivacy`, `.storyboard`, `.xib`). Binary plists are not
  supported.
- Gradle version catalogs (`.toml`), build and wrapper settings (`.properties`),
  and CI workflows (`.yaml`, `.yml`).
- Shell (`.sh`, `.bash`) and PowerShell scripts, modules, and data files
  (`.ps1`, `.psm1`, `.psd1`).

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
npx prettier --write "**/*.{kt,kts,java,gradle,groovy,xml,plist,entitlements,xcprivacy,storyboard,xib,toml,properties,yaml,yml,sh,bash,ps1,psm1,psd1}"
```

Add generated files, build directories, and machine-specific files such as
`local.properties` to your project's `.prettierignore` before running the bulk
command.

Kotlin uses [Scalar Kotlin Formatter][kotlin] in `kotlinlang` style (four-space
indentation). It honors Prettier's `printWidth` and `endOfLine`, but does not
adjust Kotlin indentation based on `tabWidth` or `useTabs`.

XML uses [Prettier's XML plugin][xml] and defaults to strict whitespace handling
so mixed content such as `Hello <b>World</b> !` retains its spacing. If you want
Prettier to reindent element-only XML more aggressively, set
`xmlWhitespaceSensitivity: "ignore"` in an override restricted to those files.
Avoid applying it to string resources with significant whitespace.

TOML (including `gradle/libs.versions.toml`) uses [prettier-plugin-toml][toml].
YAML uses [prettier-plugin-yaml][yaml] with Prettier's built-in YAML printer.
Both plugins' options can be set in the same Prettier config without listing
extra plugins.

## Tests

Run `npm test` to check parser inference and formatting for the supported files.

[kotlin]: https://www.npmjs.com/package/@scalar/kotlin-fmt
[xml]: https://github.com/prettier/plugin-xml
[toml]: https://www.npmjs.com/package/prettier-plugin-toml
[yaml]: https://www.npmjs.com/package/prettier-plugin-yaml
