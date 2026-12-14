# Templates

## How to create a template?

You can create a template by yourself. It's just a markdown file with [Mustache](https://mustache.github.io/mustache.5.html) tags. You can use [templates/default.md](../templates/default.md) as a reference. Below you can find all the tags and how to use them.

Double tags (`{{tag}}`) escape HTML characters. Use triple tags (`{{{tag}}}`) to insert the raw value, for example in code blocks.

## Singular tags

Singular tags will be replaced with the value of the tag.

| **Tag**                      | **Description**                                                             |
| ---------------------------- | --------------------------------------------------------------------------- |
| `{{title}}`                  | Title of the report                                                         |
| `{{startDate}}`              | Start date of the test run                                                  |
| `{{duration}}`               | Duration of the test run in milliseconds                                    |
| `{{durationSeconds}}`        | Duration of the test run in seconds                                         |
| `{{totalTests}}`             | Total number of tests                                                       |
| `{{passRate}}`               | Percentage of passed tests out of total tests (e.g. `83.33`, no `%` suffix) |
| `{{passedTestsCount}}`       | Number of passed tests                                                      |
| `{{failedTestsCount}}`       | Number of failed tests                                                      |
| `{{skippedTestsCount}}`      | Number of pending tests                                                     |
| `{{skippedOtherTestsCount}}` | Number of tests skipped by other tooling or runners                         |
| `{{otherTestsCount}}`        | Number of other tests                                                       |

## Block tags

### Boolean tags

Boolean tags will be replaced with the content between the tags if the condition is met.

| **Open tag**              | **Closing tag**           | **Description**                                                                                         |
| ------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------- |
| `{{#passedExists}}`       | `{{/passedExists}}`       | If there are any passed tests, then everything between these tags will be included in the report        |
| `{{#failedExists}}`       | `{{/failedExists}}`       | If there are any failed tests, then everything between these tags will be included in the report        |
| `{{#skippedExists}}`      | `{{/skippedExists}}`      | If there are any pending tests, then everything between these tags will be included in the report       |
| `{{#skippedOtherExists}}` | `{{/skippedOtherExists}}` | If there are any other skipped tests, then everything between these tags will be included in the report |

### Loop tags

Loop tags will be replaced with the content between the tags for each test with given status.

| **Open tag**             | **Closing tag**          | **Description**                                                                          |
| ------------------------ | ------------------------ | ---------------------------------------------------------------------------------------- |
| `{{#passedTests}}`       | `{{/passedTests}}`       | Everything between these tags will be included in the report for each passed test        |
| `{{#failedTests}}`       | `{{/failedTests}}`       | Everything between these tags will be included in the report for each failed test        |
| `{{#skippedTests}}`      | `{{/skippedTests}}`      | Everything between these tags will be included in the report for each pending test       |
| `{{#skippedOtherTests}}` | `{{/skippedOtherTests}}` | Everything between these tags will be included in the report for each other skipped test |

### Test tags

Test tags will be replaced with the value of the tag for each test with given status.

| **Tag**           | **Description**                                                                    |
| ----------------- | ---------------------------------------------------------------------------------- |
| `{{path}}`        | File of the suite that contains the test                                           |
| `{{title}}`       | Title of the test                                                                  |
| `{{fullTitle}}`   | Full title of the test                                                             |
| `{{duration}}`    | Duration of the test in milliseconds                                               |
| `{{timedOut}}`    | If the test timed out                                                              |
| `{{code}}`        | Code of the test (**alert**: it's a long string)                                   |
| `{{err}}`         | Object with error information (**alert**: it's an object, call properties instead) |
| `{{err.message}}` | Error message                                                                      |
| `{{err.estack}}`  | Error stack                                                                        |
| `{{err.diff}}`    | Error diff                                                                         |
| `{{uuid}}`        | UUID of the test                                                                   |
