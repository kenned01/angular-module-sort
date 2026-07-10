'use strict';

const parser = require('@babel/parser');

const Resolver = require('./resolver');
const Scope = require('./scope');
const Extractor = require('./extractor');

class Parser {

    constructor(options = {}) {

        this.options = options;

        this.parserOptions = {

            sourceType: 'unambiguous',

            allowImportExportEverywhere: true,

            plugins: [

                'asyncGenerators',
                'bigInt',
                'classProperties',
                'classPrivateMethods',
                'classPrivateProperties',
                'decorators-legacy',
                'dynamicImport',
                'exportDefaultFrom',
                'exportNamespaceFrom',
                'functionBind',
                'importMeta',
                'jsx',
                'logicalAssignment',
                'nullishCoalescingOperator',
                'numericSeparator',
                'objectRestSpread',
                'optionalCatchBinding',
                'optionalChaining',
                'topLevelAwait'

            ]

        };

    }

    parse(file) {

        return this.parseSource(

            file.contents.toString('utf8'),

            file.path

        );

    }

    parseSource(source, filename) {

        const ast = parser.parse(

            source,

            this.parserOptions

        );

        const scope = new Scope();

        const resolver = new Resolver(scope);

        const extractor = new Extractor(
            resolver
        );

        extractor.extract(ast);

        return {

            file: filename,

            declarations: extractor.declarations,

            references: extractor.references,

            diagnostics: scope.diagnostics

        };

    }

}

module.exports = Parser;