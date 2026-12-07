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
