'use strict';

const through = require('through2');
const PluginError = require('plugin-error');

const Parser = require('./lib/parser');
const Graph = require('./lib/graph');
const Sorter = require('./lib/sorter');
const Cache = require('./lib/cache');

const PLUGIN_NAME = 'gulp-angular-module-sort';

module.exports = function angularModuleSort(options = {}) {

    const parser = new Parser(options);
    const graph = new Graph(options);
    const cache = new Cache(options);

    const files = [];

    function transform(file, enc, callback) {

        // Ignorar archivos vacíos
        if (file.isNull()) {
            callback();
            return;
        }

        // Streams no soportados
        if (file.isStream()) {
            callback(new PluginError(
                PLUGIN_NAME,
                'Streaming is not supported.'
            ));
            return;
        }

        try {

            let moduleInfo;

            //
            // ¿Ya fue parseado anteriormente?
            //
            if (cache.has(file)) {

                moduleInfo = cache.get(file);

            } else {

                moduleInfo = parser.parse(file);

                cache.set(file, moduleInfo);

            }

            graph.add(file, moduleInfo);

            files.push(file);

            callback();

        } catch (err) {

            callback(
                new PluginError(
                    PLUGIN_NAME,
                    err,
                    {
                        fileName: file.path,
                        showStack: true
                    }
                )
            );

        }

    }

    function flush(callback) {

        try {

            //
            // Construye el DAG
            //
            graph.build();

            //
            // Orden topológico
            //
            const orderedFiles = Sorter.sort(
                files,
                graph
            );

            orderedFiles.forEach(file => this.push(file));

            callback();

        } catch (err) {

            callback(
                new PluginError(
                    PLUGIN_NAME,
                    err,
                    {
                        showStack: true
                    }
                )
            );

        }

    }

    return through.obj(
        transform,
        flush
    );

};