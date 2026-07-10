'use strict';

const crypto = require('crypto');

class Cache {

    constructor() {

        this.entries = new Map();

    }

    has(file) {

        const entry = this.entries.get(file.path);

        return Boolean(entry && entry.signature === this.signature(file));

    }

    get(file) {

        const entry = this.entries.get(file.path);

        return entry && entry.value;

    }

    set(file, value) {

        this.entries.set(file.path, {
            signature: this.signature(file),
            value
        });

    }

    signature(file) {

        if (!file.contents) {
            return '';
        }

        return crypto
            .createHash('sha1')
            .update(file.contents)
            .digest('hex');

    }

}

module.exports = Cache;
