# mochawesome-json-to-md

[![npm version](https://img.shields.io/npm/v/mochawesome-json-to-md)](https://www.npmjs.com/package/mochawesome-json-to-md)
[![CI](https://github.com/403-html/mochawesome-json-to-md/actions/workflows/pr-workflow.yml/badge.svg)](https://github.com/403-html/mochawesome-json-to-md/actions/workflows/pr-workflow.yml)
[![License: MIT](https://img.shields.io/github/license/403-html/mochawesome-json-to-md)](https://github.com/403-html/mochawesome-json-to-md/blob/main/LICENSE)

Convert [mochawesome](https://www.npmjs.com/package/mochawesome) JSON reports (also merged by [mochawesome-merge](https://www.npmjs.com/package/mochawesome-merge)) to Markdown, with customizable [Mustache](https://mustache.github.io/) templates.

> [!IMPORTANT]
> **Upgrading from 2.x?** Version 3 is a TypeScript rewrite with breaking changes (Node.js >= 22.18, new exit codes, new API). Templates keep working. Read the [migration guide](https://github.com/403-html/mochawesome-json-to-md/blob/main/docs/migration-v3.md).

## Install

Requires Node.js >= 22.18.

```sh
npm install --save-dev mochawesome-json-to-md
```

## Usage

```sh
npx mochawesome-json-to-md -p ./mochawesome-report/report.json -o ./report.md
```

Add `-f` to exit with code `1` when the report has failed tests, or `-t ./my-template.md` to use your own template. Run `--help` for all options.

From code (ESM, typed):

```ts
import { convertReport } from 'mochawesome-json-to-md';

const { summary } = await convertReport({ reportPath: 'report.json', outputPath: 'report.md' });
```

## Documentation

- [CLI](https://github.com/403-html/mochawesome-json-to-md/blob/main/docs/cli.md): options, exit codes, CI integration
- [Templates](https://github.com/403-html/mochawesome-json-to-md/blob/main/docs/templates.md): all template tags, with the [default template](https://github.com/403-html/mochawesome-json-to-md/blob/main/templates/default.md) as an example
- [Programmatic API](https://github.com/403-html/mochawesome-json-to-md/blob/main/docs/api.md): functions, types and errors
- [Migrating from version 2](https://github.com/403-html/mochawesome-json-to-md/blob/main/docs/migration-v3.md)

## Contributing

See [CONTRIBUTING.md](https://github.com/403-html/mochawesome-json-to-md/blob/main/CONTRIBUTING.md) and the [Code of Conduct](https://github.com/403-html/mochawesome-json-to-md/blob/main/CODE_OF_CONDUCT.md). Bugs and ideas go to [Issues](https://github.com/403-html/mochawesome-json-to-md/issues); please add a minimal report and template.

## License

[MIT](https://github.com/403-html/mochawesome-json-to-md/blob/main/LICENSE) © Tymoteusz `403-html` Stępień
