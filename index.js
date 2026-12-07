const { default: xml } = require('@prettier/plugin-xml')

module.exports = {
    ...xml,
    languages: [
        ...xml.languages,
        {
            name: 'Kotlin',
            parsers: ['kotlin'],
            extensions: ['.kt', '.kts'],
            vscodeLanguageIds: ['kotlin'],
        },
    ],
    parsers: {
        ...xml.parsers,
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
        'android-kotlin': {
            print: (path) => path.node.formatted,
        },
    },
}
