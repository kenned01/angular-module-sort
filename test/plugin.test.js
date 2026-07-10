'use strict';

const assert = require('assert');
const File = require('vinyl');

const angularModuleSort = require('../');

describe('gulp-angular-module-sort', () => {

    it('orders files by AngularJS module dependencies', (done) => {

        const stream = angularModuleSort();
        const files = [];

        stream.on('data', (file) => {
            files.push(file.path);
        });

        stream.on('error', done);

        stream.on('end', () => {

            assert.deepStrictEqual(files, [
                'shared.js',
                'app.js',
                'component.js'
            ]);

            done();

        });

        stream.write(new File({
            path: 'component.js',
            contents: Buffer.from("angular.module('app').component('x', {});")
        }));

        stream.write(new File({
            path: 'app.js',
            contents: Buffer.from("angular.module('app', ['shared']);")
        }));

        stream.write(new File({
            path: 'shared.js',
            contents: Buffer.from("angular.module('shared', []);")
        }));

        stream.end();

    });

});
