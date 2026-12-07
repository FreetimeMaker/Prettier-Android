import xml from '@prettier/plugin-xml'
import toml from 'prettier-plugin-toml'
import * as yaml from 'prettier-plugin-yaml'

export default {
    languages: [
        ...xml.languages,
        ...toml.languages,
        {
            name: 'Kotlin',
            parsers: ['kotlin'],
            extensions: ['.kt', '.kts'],
            vscodeLanguageIds: ['kotlin'],
        },
    ],
    parsers: {
        ...xml.parsers,
        ...toml.parsers,
        ...yaml.parsers,
        kotlin: {
            astFormat: 'android-kotlin',
            async parse(text, options) {
                const { format } = await import('@scalar/kotlin-fmt')
                const formatted = await format(text, {
                    style: 'kotlinlang',
                    maxWidth: options.printWidth,
                    removeUnusedImports: false,
                })
                return { formatted, sourceLength: text.length }
            },
            locStart: () => 0,
            locEnd: (node) => node.sourceLength,
        },
    },
    printers: {
        ...xml.printers,
        ...toml.printers,
        'android-kotlin': {
            print: (path) => path.node.formatted,
        },
    },
    options: { ...xml.options, ...toml.options, ...yaml.options },
    defaultOptions: { ...xml.defaultOptions, ...yaml.defaultOptions },
}
