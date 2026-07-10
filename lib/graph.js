'use strict';

class Graph {

    constructor() {

        this.entries = new Map();
        this.moduleDeclarations = new Map();
        this.dependencies = new Map();

    }

    add(file, moduleInfo) {

        this.entries.set(file, moduleInfo);

    }

    build() {

        this.moduleDeclarations.clear();
        this.dependencies.clear();

        this.entries.forEach((moduleInfo, file) => {

            this.dependencies.set(file, new Set());

            moduleInfo.declarations.forEach((declaration) => {

                if (!this.moduleDeclarations.has(declaration.name)) {
                    this.moduleDeclarations.set(declaration.name, new Set());
                }

                this.moduleDeclarations.get(declaration.name).add(file);

            });

        });

        this.entries.forEach((moduleInfo, file) => {

            moduleInfo.declarations.forEach((declaration) => {

                declaration.dependencies.forEach((moduleName) => {
                    this.addModuleDependency(file, moduleName);
                });

            });

            moduleInfo.references.forEach((reference) => {
                this.addModuleDependency(file, reference.name);
            });

        });

    }

    addModuleDependency(file, moduleName) {

        const declaringFiles = this.moduleDeclarations.get(moduleName);

        if (!declaringFiles) {
            return;
        }

        declaringFiles.forEach((declaringFile) => {

            if (declaringFile !== file) {
                this.dependencies.get(file).add(declaringFile);
            }

        });

    }

    getDependencies(file) {

        return this.dependencies.get(file) || new Set();

    }

}

module.exports = Graph;
