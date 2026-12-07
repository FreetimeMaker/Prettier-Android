import xml from '@prettier/plugin-xml'
import groovy from 'prettier-plugin-groovy'
import java from 'prettier-plugin-java'
import powershell from 'prettier-plugin-powershell'
import * as properties from 'prettier-plugin-properties'
import * as sh from 'prettier-plugin-sh'
import toml from 'prettier-plugin-toml'
import * as yaml from 'prettier-plugin-yaml'

export default {
    languages: [
        ...xml.languages,
        ...toml.languages,
        ...java.languages,
        ...properties.languages,
        ...powershell.languages,
        ...sh.languages.filter((language) => language.name === 'Shell'),
        ...groovy.languages.map((language) => ({
            ...language,
            extensions: [...language.extensions, '.gradle'],
        })),
        {
            name: 'Apple XML Configuration',
            parsers: ['xml'],
            extensions: ['.entitlements', '.xcprivacy'],
        },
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
        ...java.parsers,
        ...properties.parsers,
        ...groovy.parsers,
        ...powershell.parsers,
        sh: sh.parsers.sh,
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
        ...java.printers,
        ...properties.printers,
        ...groovy.printers,
        ...powershell.printers,
        sh: sh.printers.sh,
        'android-kotlin': {
            print: (path) => path.node.formatted,
        },
    },
    options: {
        ...xml.options,
        ...toml.options,
        ...yaml.options,
        ...properties.options,
        ...powershell.options,
        ...sh.options,
    },
    defaultOptions: { ...xml.defaultOptions, ...yaml.defaultOptions },
}
