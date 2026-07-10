'use strict';

const traverse = require('@babel/traverse').default;

const REGISTRATION_METHODS = new Set([
    'animation',
    'component',
    'config',
    'constant',
    'controller',
    'decorator',
    'directive',
    'factory',
    'filter',
    'provider',
    'run',
    'service',
    'value'
]);

class Extractor {

    constructor(resolver) {

        this.resolver = resolver;
        this.declarations = [];
        this.references = [];

    }

    extract(ast) {

        traverse(ast, {

            CallExpression: (path) => {

                if (this.isAngularModuleCall(path)) {
                    this.extractModuleCall(path);
                    return;
                }

                const moduleCall = this.getChainedModuleCall(path);

                if (moduleCall) {
                    this.extractChainedRegistration(path, moduleCall);
                }

            }

        });

    }

    extractModuleCall(path) {

        const args = path.get('arguments');
        const name = this.resolver.resolve(args[0]);

        if (typeof name !== 'string' || name.length === 0) {
            return;
        }

        if (args.length > 1) {

            const dependencies = this.normalizeDependencies(
                this.resolver.resolve(args[1])
            );

            this.declarations.push({
                name,
                dependencies,
                loc: this.getLoc(path)
            });

            return;

        }

        this.references.push({
            name,
            kind: 'module',
            loc: this.getLoc(path)
        });

    }

    extractChainedRegistration(path, moduleCall) {

        const callee = path.get('callee');

        if (!callee.isMemberExpression()) {
            return;
        }

        const method = this.getMemberName(callee);

        if (!REGISTRATION_METHODS.has(method)) {
            return;
        }

        const moduleName = this.resolver.resolve(moduleCall.get('arguments')[0]);

        if (typeof moduleName !== 'string' || moduleName.length === 0) {
            return;
        }

        this.references.push({
            name: moduleName,
            kind: method,
            loc: this.getLoc(path)
        });

    }

    getChainedModuleCall(path) {

        const callee = path.get('callee');

        if (!callee.isMemberExpression()) {
            return null;
        }

        const object = callee.get('object');

        return object.isCallExpression() && this.isAngularModuleCall(object)
            ? object
            : null;

    }

    isAngularModuleCall(path) {

        const callee = path.get('callee');

        if (!callee.isMemberExpression()) {
            return false;
        }

        const object = callee.get('object');
        const property = this.getMemberName(callee);

        return property === 'module'
            && object.isIdentifier({ name: 'angular' });

    }

    getMemberName(path) {

        if (path.node.computed) {
            return this.resolver.resolve(path.get('property'));
        }

        return path.node.property && path.node.property.name;

    }

    normalizeDependencies(value) {

        if (!Array.isArray(value)) {
            return [];
        }

        return value.filter((dependency) => typeof dependency === 'string'
            && dependency.length > 0);

    }

    getLoc(path) {

        if (!path.node.loc) {
            return null;
        }

        return {
            start: path.node.loc.start,
            end: path.node.loc.end
        };

    }

}

module.exports = Extractor;
