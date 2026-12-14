# CLI

## Usage

Generate a markdown report from a mochawesome JSON file:

```sh
npx mochawesome-json-to-md -p ./your/report/files/path.json -o ./generated.md
```

## Options

| **Option**           | **Alias** | **Description**                                   | **Required** | **Default**                                     |
| -------------------- | --------- | ------------------------------------------------- | ------------ | ----------------------------------------------- |
| `--path`             | `-p`      | Path to the JSON report                           | Yes          |                                                 |
| `--output`           | `-o`      | Path to the output markdown file                  | No           | ./md-reports/output.md                          |
| `--template`         | `-t`      | Path to the markdown template file                | No           | [templates/default.md](../templates/default.md) |
| `--title`            | `-T`      | Title for the report                              | No           | Test Report                                     |
| `--fail-on-failures` | `-f`      | Exit with code `1` if the report has failed tests | No           | false                                           |
| `--verbose`          | `-v`      | Write the conversion steps to stderr              | No           | false                                           |
| `--version`          | `-V`      | Show the version                                  | No           |                                                 |
| `--help`             | `-h`      | Show the help                                     | No           |                                                 |

## Exit codes

| **Code** | **Meaning**                                                                |
| -------- | -------------------------------------------------------------------------- |
| `0`      | The markdown file was written                                              |
| `1`      | The markdown file was written, but the report has failed tests (`-f` only) |
| `2`      | Error: wrong arguments, a file cannot be read, or the report is not valid  |

## CI integration

GitHub Actions can append the generated markdown to the job summary:

```sh
npx mochawesome-json-to-md -p ./your/report/files/path.json -o ./generated.md
cat ./generated.md >> "$GITHUB_STEP_SUMMARY"
```

See the real `test-and-summary` job in [pr-workflow.yml](../.github/workflows/pr-workflow.yml).

GitLab CI does not provide a job summary file; a common pattern is to save the markdown as a job artifact or post it to MR.
