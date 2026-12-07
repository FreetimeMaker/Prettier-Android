const assert = require('node:assert/strict')
const test = require('node:test')
const prettier = require('prettier')
const plugin = require('./index.js')

const plugins = [plugin]

test('infers Kotlin and XML parsers from Android filenames', async () => {
    for (const [filepath, parser] of [
        ['Main.kt', 'kotlin'],
        ['build.gradle.kts', 'kotlin'],
        ['AndroidManifest.xml', 'xml'],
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
