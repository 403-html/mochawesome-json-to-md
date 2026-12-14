# Programmatic API

The package is ESM only.

```ts
import { convertReport } from 'mochawesome-json-to-md';

const { markdown, summary } = await convertReport({
  reportPath: './mochawesome-report/report.json',
  outputPath: './report.md',
  title: 'Nightly run', // optional
  templatePath: './my-template.md', // optional, defaults to the bundled template
});

console.log(`${summary.passRate}% passed, ${summary.tests.failed.length} failed`);
```

Every step is also exported as a pure function, so you can use the parts you need without file I/O:

```ts
import { parseReport, renderMarkdown, summarize, toTemplateView } from 'mochawesome-json-to-md';

const summary = summarize(parseReport(JSON.parse(json)));
const markdown = renderMarkdown(template, toTemplateView(summary, 'My report'));
```

| **Export**                                          | **Description**                                                           |
| --------------------------------------------------- | ------------------------------------------------------------------------- |
| `convertReport(options)`                            | Read the report and template, write the markdown file (async)             |
| `generateMarkdown({ report, template, title })`     | Same conversion without file I/O                                          |
| `parseReport(value)`                                | Validate unknown JSON as a mochawesome report; throws `ReportFormatError` |
| `listTestCases(report)`                             | Flatten all suites to a list of tests with their outcome and file         |
| `summarize(report)`                                 | Group the tests by outcome and calculate the pass rate                    |
| `toTemplateView(summary, title)`                    | Make the template tags listed below                                       |
| `renderMarkdown(template, view)`                    | Render a Mustache template                                                |
| `runCli(args, dependencies)`                        | Run the CLI with injected I/O; returns the exit code                      |
| `ReportFormatError`, `InputFileError`, `UsageError` | Error classes, so you can handle each failure type                        |

All types (`Report`, `Summary`, `TestCase`, `TemplateView`, ...) are exported too.
