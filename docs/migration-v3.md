# Migrating from version 2 to 3

Version 3 is a rewrite in TypeScript. Templates that use the tags above work without change. The breaking changes are:

- **Node.js >= 22.18** is required (was >= 20).
- **Default template**: when `--template` is not set, the template bundled with the package is used. Version 2 looked for `./sample-template.md` in the current folder.
- **Exit codes**: errors now exit with `2`; `1` means only "failed tests with `--fail-on-failures`".
- **Logging**: the CLI is quiet on success. Use `--verbose` to write the steps to stderr.
- **Removed test tags**: `{{state}}`, `{{speed}}`, `{{pass}}`, `{{fail}}`, `{{pending}}`, `{{skipped}}`, `{{context}}`, `{{parentUUID}}` and `{{isHook}}`. Use the loop tags to select tests by outcome.
- **Test order** in each list follows the report (depth first); version 2 went breadth first through nested suites.
- **Programmatic API**: it is async and has new names. `convertMochaToMarkdown` is now `convertReport`, `validateTestResultsSchema` is now `parseReport`, `extractTestResultsInfo` is now `summarize` + `toTemplateView`. `configureProgram`, `createLogger`, `readJsonFile`, `collectTestsByType` and `validateCliOptions` were removed. Errors are thrown as typed error classes instead of a `false` return value.
- **Dependencies**: `commander` and `winston` were removed; `mustache` is the only runtime dependency.
