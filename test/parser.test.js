'use strict';

const assert = require('assert');

const Parser = require('../lib/parser');

describe('Parser', () => {

    it('extracts AngularJS module declarations and static dependencies', () => {

        const parser = new Parser();

        const result = parser.parseSource(`
            const base = ['ngRoute'];
            const feature = 'shared';

            angular
                .module('app', base.concat([feature]))
                .controller('MainCtrl', function () {});

            angular.module('shared', []);
        `, 'app.js');

        assert.deepStrictEqual(result.declarations, [
            {
                name: 'app',
                dependencies: ['ngRoute', 'shared'],
                loc: result.declarations[0].loc
            },
            {
                name: 'shared',
                dependencies: [],
                loc: result.declarations[1].loc
            }
        ]);

        assert.deepStrictEqual(result.references, [
            {
                name: 'app',
                kind: 'controller',
                loc: result.references[0].loc
            }
        ]);

        assert.deepStrictEqual(result.diagnostics, []);

    });

});
