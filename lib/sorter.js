'use strict';

class Sorter {

    static sort(files, graph) {

        const ordered = [];
        const visited = new Set();
        const visiting = new Set();
        const fileSet = new Set(files);

        files.forEach((file) => {
            this.visit(file, graph, fileSet, visited, visiting, ordered);
        });

        return ordered;

    }

    static visit(file, graph, fileSet, visited, visiting, ordered) {

        if (visited.has(file)) {
            return;
        }

        if (visiting.has(file)) {
            throw new Error(`Circular AngularJS module dependency involving "${file.path}".`);
        }

        visiting.add(file);

        graph.getDependencies(file).forEach((dependency) => {

            if (fileSet.has(dependency)) {
                this.visit(dependency, graph, fileSet, visited, visiting, ordered);
            }

        });

        visiting.delete(file);
        visited.add(file);
        ordered.push(file);

    }

}

module.exports = Sorter;
