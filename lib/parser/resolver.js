'use strict';

class Resolver {

    constructor(scope) {

        this.scope = scope;

    }

    resolve(path) {

        if (!path || !path.node) {
            return undefined;
        }

        const evaluation = path.evaluate ? path.evaluate() : null;

        if (evaluation && evaluation.confident) {
            return evaluation.value;
        }

        switch (path.node.type) {

            case 'Identifier':
                return this.resolveIdentifier(path);

            case 'ArrayExpression':
                return this.resolveArray(path);

            case 'ObjectExpression':
                return this.resolveObject(path);

            case 'TemplateLiteral':
                return this.resolveTemplate(path);

            case 'UnaryExpression':
                return this.resolveUnary(path);

            case 'BinaryExpression':
                return this.resolveBinary(path);

            case 'LogicalExpression':
                return this.resolveLogical(path);

            case 'ConditionalExpression':
                return this.resolveConditional(path);

            case 'MemberExpression':
                return this.resolveMember(path);

            case 'CallExpression':
                return this.resolveCall(path);

            case 'StringLiteral':
            case 'BooleanLiteral':
            case 'NumericLiteral':
            case 'NullLiteral':
                return path.node.value;

            default:
                return undefined;

        }

    }

    resolveIdentifier(path) {

        const name = path.node.name;

        if (this.scope.has(name)) {
            return this.scope.get(name);
        }

        const binding = path.scope.getBinding(name);

        if (!binding || !binding.path) {
            return undefined;
        }

        if (!binding.path.isVariableDeclarator()) {
            return undefined;
        }

        if (this.scope.isResolving(name)) {
            throw new Error(`Circular dependency while resolving "${name}".`);
        }

        this.scope.begin(name);

        try {

            const init = binding.path.get('init');
            const value = this.resolve(init);

            this.scope.set(name, value);

            return value;

        } finally {

            this.scope.end(name);

        }

    }

    resolveArray(path) {

        const result = [];

        path.get('elements').forEach((element) => {

            if (!element.node) {
                return;
            }

            if (element.isSpreadElement()) {

                const spread = this.resolve(element.get('argument'));

                if (Array.isArray(spread)) {
                    result.push(...spread);
                }

                return;

            }

            result.push(this.resolve(element));

        });

        return result;

    }

    resolveObject(path) {

        const result = {};

        path.get('properties').forEach((property) => {

            if (property.isSpreadElement()) {

                const spread = this.resolve(property.get('argument'));

                if (spread && typeof spread === 'object' && !Array.isArray(spread)) {
                    Object.assign(result, spread);
                }

                return;

            }

            if (!property.isObjectProperty()) {
                return;
            }

            const key = this.resolveObjectKey(property);

            if (key === undefined) {
                return;
            }

            result[key] = this.resolve(property.get('value'));

        });

        return result;

    }

    resolveObjectKey(path) {

        if (path.node.computed) {
            return this.resolve(path.get('key'));
        }

        const key = path.node.key;

        if (!key) {
            return undefined;
        }

        return key.name !== undefined ? key.name : key.value;

    }

    resolveTemplate(path) {

        let output = '';
        const quasis = path.get('quasis');
        const expressions = path.get('expressions');

        quasis.forEach((quasi, index) => {

            output += quasi.node.value.cooked;

            if (expressions[index]) {
                output += this.resolve(expressions[index]);
            }

        });

        return output;

    }

    resolveUnary(path) {

        const argument = this.resolve(path.get('argument'));

        switch (path.node.operator) {

            case '!':
                return !argument;

            case '+':
                return +argument;

            case '-':
                return -argument;

            case '~':
                return ~argument;

            case 'typeof':
                return typeof argument;

            default:
                return undefined;

        }

    }

    resolveBinary(path) {

        const left = this.resolve(path.get('left'));
        const right = this.resolve(path.get('right'));

        switch (path.node.operator) {

            case '+':
                return left + right;

            case '-':
                return left - right;

            case '*':
                return left * right;

            case '/':
                return left / right;

            case '%':
                return left % right;

            case '===':
                return left === right;

            case '!==':
                return left !== right;

            case '==':
                return left == right;

            case '!=':
                return left != right;

            default:
                return undefined;

        }

    }

    resolveLogical(path) {

        const left = this.resolve(path.get('left'));

        if (path.node.operator === '&&') {
            return left && this.resolve(path.get('right'));
        }

        if (path.node.operator === '||') {
            return left || this.resolve(path.get('right'));
        }

        if (path.node.operator === '??') {
            return left ?? this.resolve(path.get('right'));
        }

        return undefined;

    }

    resolveConditional(path) {

        return this.resolve(path.get('test'))
            ? this.resolve(path.get('consequent'))
            : this.resolve(path.get('alternate'));

    }

    resolveMember(path) {

        const object = this.resolve(path.get('object'));
        const property = path.node.computed
            ? this.resolve(path.get('property'))
            : path.node.property && path.node.property.name;

        if (object == null || property === undefined) {
            return undefined;
        }

        return object[property];

    }

    resolveCall(path) {

        const callee = path.get('callee');

        if (!callee.isMemberExpression()) {
            return undefined;
        }

        const object = this.resolve(callee.get('object'));
        const property = callee.node.computed
            ? this.resolve(callee.get('property'))
            : callee.node.property && callee.node.property.name;

        if (object == null || property === undefined) {
            return undefined;
        }

        const args = path.get('arguments').map((argument) => this.resolve(argument));

        if (Array.isArray(object) && property === 'concat') {
            return object.concat(...args);
        }

        if (Array.isArray(object) && property === 'slice') {
            return object.slice(...args);
        }

        if (typeof object === 'string' && property === 'trim') {
            return object.trim();
        }

        if (typeof object === 'string' && property === 'toLowerCase') {
            return object.toLowerCase();
        }

        if (typeof object === 'string' && property === 'toUpperCase') {
            return object.toUpperCase();
        }

        return undefined;

    }

}

module.exports = Resolver;
