# gulp-angular-module-sort

Sort AngularJS source files in a Gulp stream by module dependency order.

`gulp-angular-module-sort` is a modern replacement for `gulp-angular-filesort` that uses Babel to parse JavaScript instead of relying on fragile regular expressions. It detects AngularJS module declarations, module dependencies, and common chained registrations, then emits files in an order that lets dependent modules load after the modules they require.

## Installation

```sh
npm install --save-dev gulp-angular-module-sort
```

## Usage

```js
'use strict';

const gulp = require('gulp');
const concat = require('gulp-concat');
const angularModuleSort = require('gulp-angular-module-sort');

function scripts() {
    return gulp.src('src/**/*.js')
        .pipe(angularModuleSort())
        .pipe(concat('app.js'))
        .pipe(gulp.dest('dist'));
}

exports.scripts = scripts;
```

Given these files:

```js
// component.js
angular.module('app').component('exampleWidget', {});

// app.js
angular.module('app', ['shared']);

// shared.js
angular.module('shared', []);
```

The plugin emits:

```text
shared.js
app.js
component.js
```

## What It Detects

The sorter understands AngularJS module declarations:

```js
angular.module('app', ['ngRoute', 'shared']);
```

It also detects references to existing modules:

```js
angular.module('app');
angular.module('app').controller('MainCtrl', function () {});
angular.module('app').component('exampleWidget', {});
```

Supported chained registration methods include:

```text
animation
component
config
constant
controller
decorator
directive
factory
filter
provider
run
service
value
```

Dependency arrays can use static expressions that can be resolved at build time:

```js
const baseModules = ['ngRoute'];
const featureModule = 'shared';

angular.module('app', baseModules.concat([featureModule]));
```

## Notes

- Only buffered Vinyl files are supported. Streaming files will emit a plugin error.
- Dependencies are sorted only when the declaring module file is present in the same stream.
- Circular AngularJS module dependencies throw an error instead of producing an unsafe order.
- The package is CommonJS and requires Node.js 18 or newer.

## API

### `angularModuleSort([options])`

Returns a Gulp-compatible transform stream.

```js
const angularModuleSort = require('gulp-angular-module-sort');

gulp.src('src/**/*.js')
    .pipe(angularModuleSort())
    .pipe(gulp.dest('dist'));
```

The current release does not require options.

## Development

```sh
npm install
npm test
npm run coverage
```

To inspect the package contents before publishing:

```sh
npm pack --dry-run
```

## License

MIT © Kenned Mena
