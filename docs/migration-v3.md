# Migrating from version 2 to 3

Version 3 is a rewrite in TypeScript. Most users only need to check the Node.js version and the exit codes. Templates that use the documented tags work without change.

## Summary

| **Area**                                                  | **Version 2**                                | **Version 3**                                 |
| --------------------------------------------------------- | -------------------------------------------- | --------------------------------------------- |
| [Node.js](#nodejs)                                        | >= 20                                        | >= 22.18                                      |
| [Default template](#default-template)                     | `./sample-template.md` in the current folder | `templates/default.md` bundled in the package |
| [Exit codes](#exit-codes)                                 | `1` for every problem                        | `1` failed tests (`-f`), `2` error            |
| [Logging](#logging)                                       | Info lines on every run (stdout)             | Quiet; `--verbose` writes to stderr           |
| [Test tags](#test-tags)                                   | All raw mochawesome test fields              | Documented subset                             |
| [Error messages](#error-messages-in-the-default-template) | HTML-escaped in the default template         | Raw in the default template                   |
| [Test order](#test-order)                                 | Breadth first                                | Depth first (report order)                    |
| [Programmatic API](#programmatic-api)                     | Sync, returns `boolean`                      | Async, throws typed errors                    |

## Node.js

Version 3 needs Node.js 22.18 or newer.

Before:

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: '20'
```

After:

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: '22'
```

## Default template

Version 2 used `./sample-template.md` relative to the current folder, so the command failed when that file was not there. Version 3 uses the template that is bundled with the package.

Before (you had to copy the sample template into your project):

```sh
cp node_modules/mochawesome-json-to-md/sample-template.md .
npx mochawesome-json-to-md -p report.json
```

After:

```sh
npx mochawesome-json-to-md -p report.json
```

If you use your own template, nothing changes:

```sh
npx mochawesome-json-to-md -p report.json -t ./my-template.md
```

## Exit codes

| **Code** | **Version 2**                                        | **Version 3**                                        |
| -------- | ---------------------------------------------------- | ---------------------------------------------------- |
| `0`      | Success                                              | Success                                              |
| `1`      | Any error, or failed tests with `--fail-on-failures` | Failed tests with `--fail-on-failures` only          |
| `2`      | Not used                                             | Error: wrong arguments, missing file, invalid report |

Before:

```sh
npx mochawesome-json-to-md -p report.json -f
if [ $? -eq 1 ]; then echo "tests failed (or the tool failed)"; fi
```

After:

```sh
npx mochawesome-json-to-md -p report.json -f
case $? in
  0) echo "all tests passed" ;;
  1) echo "tests failed" ;;
  *) echo "conversion error" ;;
esac
```

## Logging

Version 2 always wrote timestamped info lines with `winston`. Version 3 writes nothing on success, so stdout stays clean. Errors always go to stderr.

Before:

```text
$ npx mochawesome-json-to-md -p report.json
2024-01-01T00:00:00.000Z | info | Starting Mocha to Markdown conversion
2024-01-01T00:00:00.001Z | info | Reading test results from: report.json
...
```

After:

```text
$ npx mochawesome-json-to-md -p report.json
$ npx mochawesome-json-to-md -p report.json -v
Reading report: report.json
Using template: (default)
Wrote Markdown: ./md-reports/output.md
Tests: 12 passed, 1 failed, 0 pending, 2 skipped
```

## Test tags

Inside the loop tags (`{{#passedTests}}`, `{{#failedTests}}`, ...), version 2 gave every raw field of the mochawesome test. Version 3 gives a documented set: `uuid`, `title`, `fullTitle`, `path`, `duration`, `timedOut`, `code` and `err` (`message`, `estack`, `diff`). See [Templates](./templates.md#test-tags).

These tags were removed: `{{state}}`, `{{speed}}`, `{{pass}}`, `{{fail}}`, `{{pending}}`, `{{skipped}}`, `{{context}}`, `{{parentUUID}}` and `{{isHook}}`. The outcome is already known from the loop tag that contains the test.

Before:

```md
{{#failedTests}}
- {{title}} ({{state}}, {{speed}})
{{/failedTests}}
```

After:

```md
{{#failedTests}}
- {{title}} (failed, {{duration}} ms)
{{/failedTests}}
```

## Error messages in the default template

The default template now uses a triple tag for the error message inside its `diff` code block. Mustache does not HTML-escape triple tags, so the message shows as written.

Before (template line and output):

```md
{{err.message}}
```

```text
  expected &lt;a&gt; to equal &lt;b&gt;
```

After:

```md
{{{err.message}}}
```

```text
  expected <a> to equal <b>
```

Your own templates are not changed. Use `{{{tag}}}` where you want the raw value.

## Test order

The tests in each list now follow the order of the report: a suite, then its child suites (depth first). Version 2 went through the nested suites level by level (breadth first). The order only changes for reports with nested suites.

## Programmatic API

The API is async, has new names, and throws typed errors. `convertMochaToMarkdown` returned `false` on any error. `convertReport` throws `InputFileError` or `ReportFormatError`.

| **Version 2**                                                  | **Version 3**                                             |
| -------------------------------------------------------------- | --------------------------------------------------------- |
| `convertMochaToMarkdown(opts)`                                 | `await convertReport(options)`                            |
| `validateTestResultsSchema(json)`                              | `parseReport(json)`                                       |
| `extractTestResultsInfo(results)`                              | `summarize(report)` and `toTemplateView(summary, title)`  |
| `collectTestsByType({ type, suiteList })`                      | `listTestCases(report)` or `summarize(report).tests`      |
| `readJsonFile(path)`                                           | `JSON.parse(await readFile(path, 'utf8'))`                |
| `runCli(argv)`                                                 | `await runCli(args, dependencies)`; returns the exit code |
| `configureProgram()`, `createLogger()`, `validateCliOptions()` | Removed                                                   |

Option names of the conversion changed:

| **Version 2**       | **Version 3**                                |
| ------------------- | -------------------------------------------- |
| `path`              | `reportPath`                                 |
| `output`            | `outputPath`                                 |
| `template`          | `templatePath`                               |
| `title`             | `title`                                      |
| `failOnFailures`    | Removed: check `summary.tests.failed.length` |
| `verbose`, `logger` | Removed: the API does not log                |

Before:

```js
import { convertMochaToMarkdown } from 'mochawesome-json-to-md';

const ok = convertMochaToMarkdown({
  path: 'report.json',
  output: 'report.md',
  template: './sample-template.md',
  title: 'Nightly',
  failOnFailures: true,
});
if (!ok) {
  process.exitCode = 1;
}
```

After:

```ts
import { convertReport, InputFileError, ReportFormatError } from 'mochawesome-json-to-md';

try {
  const { summary } = await convertReport({
    reportPath: 'report.json',
    outputPath: 'report.md',
    title: 'Nightly',
  });
  if (summary.tests.failed.length > 0) {
    process.exitCode = 1;
  }
} catch (error) {
  if (error instanceof InputFileError || error instanceof ReportFormatError) {
    console.error(error.message);
    process.exitCode = 2;
  } else {
    throw error;
  }
}
```

Before (read the numbers from a report):

```js
import {
  extractTestResultsInfo,
  readJsonFile,
  validateTestResultsSchema,
} from 'mochawesome-json-to-md';

const info = extractTestResultsInfo(validateTestResultsSchema(readJsonFile('report.json')));
console.log(info.passRate, info.failedTestsCount);
```

After:

```ts
import { readFile } from 'node:fs/promises';
import { parseReport, summarize } from 'mochawesome-json-to-md';

const summary = summarize(parseReport(JSON.parse(await readFile('report.json', 'utf8'))));
console.log(summary.passRate, summary.tests.failed.length);
```

The package is ESM only, as in version 2. Type declarations are now generated from the source, so they always match the code. See [Programmatic API](./api.md) for all exports.
