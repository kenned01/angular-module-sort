'use strict';

class Scope {

    constructor() {

        //
        // Cache de valores ya evaluados
        //
        this.cache = new Map();

        //
        // Variables actualmente resolviéndose
        // (detección de ciclos)
        //
        this.resolving = new Set();

        //
        // Diagnósticos encontrados
        //
        this.diagnostics = [];

    }

    has(name) {

        return this.cache.has(name);

    }

    get(name) {

        return this.cache.get(name);

    }

    set(name, value) {

        this.cache.set(
            name,
            value
        );

    }

    begin(name) {

        if (this.resolving.has(name)) {

            throw new Error(

                `Circular dependency detected while resolving "${name}".`

            );

        }

        this.resolving.add(name);

    }

    end(name) {

        this.resolving.delete(name);

    }

    isResolving(name) {

        return this.resolving.has(name);

    }

    warn(message, loc = null) {

        this.diagnostics.push({

            severity: 'warning',

            message,

            loc

        });

    }

    error(message, loc = null) {

        this.diagnostics.push({

            severity: 'error',

            message,

            loc

        });

    }

}

module.exports = Scope;