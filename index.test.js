import assert from 'node:assert/strict'
import test from 'node:test'
import * as prettier from 'prettier'

import plugin from './index.js'

const plugins = [plugin]

test('infers parsers from Android project filenames', async () => {
    for (const [filepath, parser] of [
        ['Main.kt', 'kotlin'],
        ['build.gradle.kts', 'kotlin'],
        ['AndroidManifest.xml', 'xml'],
        ['gradle/libs.versions.toml', 'toml'],
        ['.github/workflows/build.yaml', 'yaml'],
        ['lefthook.yml', 'yaml'],
        ['scripts/build.sh', 'sh'],
        ['scripts/build.ps1', 'powershell'],
        ['scripts/helpers.psm1', 'powershell'],
        ['scripts/settings.psd1', 'powershell'],
        ['app/src/main/java/example/MainActivity.java', 'java'],
        ['gradle.properties', 'dot-properties'],
        ['gradle/wrapper/gradle-wrapper.properties', 'dot-properties'],
        ['app/build.gradle', 'groovy'],
        ['settings.gradle', 'groovy'],
        ['iosApp/Info.plist', 'xml'],
        ['iosApp/LaunchScreen.storyboard', 'xml'],
        ['iosApp/iosApp.entitlements', 'xml'],
        ['iosApp/PrivacyInfo.xcprivacy', 'xml'],
    ]) {
        assert.equal(
            (await prettier.getFileInfo(filepath, { plugins })).inferredParser,
            parser
        )
    }
})

test('formats Android XML without changing mixed-content spacing', async () => {
    const input =
        '<resources><string name = "hi">Hallo <b>Welt</b> !</string></resources>'
    const expected =
        '<resources><string name="hi">Hallo <b>Welt</b> !</string></resources>\n'
    assert.equal(
        await prettier.format(input, { plugins, filepath: 'strings.xml' }),
        expected
    )
})

test('formats a Gradle version catalog with TOML plugin options', async () => {
    const input = '[versions]\nkotlin="2.2.0"\n'
    const options = { plugins, filepath: 'gradle/libs.versions.toml' }
    assert.equal(
        await prettier.format(input, options),
        '[versions]\nkotlin = "2.2.0"\n'
    )
    assert.equal(
        await prettier.format(input, {
            ...options,
            keyValueEqualsSignSpaceWidth: 0,
        }),
        input
    )
})

test('formats YAML with the external plugin and its options', async () => {
    const input = 'build: {runs: [lint,test]}\n'
    const formatted = await prettier.format(input, {
        plugins,
        filepath: 'build.yml',
        yamlQuoteKeys: true,
    })
    assert.equal(formatted, '"build": { "runs": [lint, test] }\n')
})

test('formats Java sources without a JVM', async () => {
    assert.equal(
        await prettier.format('class MainActivity{int answer(){return 42;}}', {
            plugins,
            filepath: 'MainActivity.java',
        }),
        'class MainActivity {\n\n  int answer() {\n    return 42;\n  }\n}\n'
    )
})

test('formats Gradle properties and preserves escaped Windows paths', async () => {
    const input = String.raw`sdk.dir=C:\\Android\\Sdk`
    assert.equal(
        await prettier.format(input, {
            plugins,
            filepath: 'gradle.properties',
        }),
        String.raw`sdk.dir = C:\\Android\\Sdk` + '\n'
    )
})

test('formats Shell scripts', async () => {
    assert.equal(
        await prettier.format('if true;then\necho ok\nfi\n', {
            plugins,
            filepath: 'build.sh',
            tabWidth: 2,
        }),
        'if true; then\n  echo ok\nfi\n'
    )
})

test('formats PowerShell scripts', async () => {
    assert.equal(
        await prettier.format('if(1 -eq 1){\nWrite-Output "ok"\n}\n', {
            plugins,
            filepath: 'build.ps1',
            powershellIndentSize: 2,
        }),
        'if (1 -eq 1) {\n  Write-Output "ok"\n}\n'
    )
})

test('formats Gradle Groovy scripts', async () => {
    const input = 'plugins{\n    id "com.android.application"\n}\n'
    assert.equal(
        await prettier.format(input, { plugins, filepath: 'build.gradle' }),
        'plugins {\n  id "com.android.application"\n}'
    )
})

test('formats Apple privacy manifests as XML', async () => {
    assert.equal(
        await prettier.format('<plist version = "1.0"><dict/></plist>', {
            plugins,
            filepath: 'PrivacyInfo.xcprivacy',
        }),
        '<plist version="1.0"><dict /></plist>\n'
    )
})

test('formats Kotlin source and is idempotent', async () => {
    const options = { plugins, filepath: 'Main.kt' }
    const formatted = await prettier.format(
        'fun main(){println("Grüße")}',
        options
    )
    assert.equal(formatted, 'fun main() {\n    println("Grüße")\n}\n')
    assert.equal(await prettier.format(formatted, options), formatted)
})

test('formats Kotlin scripts and applies Prettier line endings', async () => {
    const formatted = await prettier.format('plugins{ id("x") }', {
        plugins,
        filepath: 'build.gradle.kts',
        endOfLine: 'crlf',
    })
    assert.equal(formatted, 'plugins { id("x") }\r\n')
})

test('rejects malformed Kotlin rather than returning formatter diagnostics', async () => {
    await assert.rejects(
        prettier.format('fun {', {
            plugins,
            filepath: 'Main.kt',
        }),
        /error:/i
    )
})
