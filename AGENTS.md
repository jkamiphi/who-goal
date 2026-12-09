# Repository Guidelines

## Project Structure and Module Organization

`who-goal` is a greenfield repository. The first implementation should document where application code, tests, fixtures, and assets live. Follow the chosen framework’s directory conventions and keep code for the same feature together where those conventions allow. Use descriptive names that reflect each module’s responsibility.

## Build, Test, and Development Commands

Add a short quickstart when the project gains a runnable entry point. List prerequisites and give copyable commands for installing dependencies, running locally, building, and testing. For each command, specify the directory to run it from and any required configuration. Update the quickstart when a command changes.

## Coding Style and Naming

Use the indentation and naming conventions of the selected language and framework. When a formatter or linter is introduced, check its configuration into the repository and document how contributors run it. Keep formatting changes focused on the files affected by the contribution.

## Testing Guidelines

Document the test runner, test file naming pattern, and any coverage target when the suite is introduced. For behavior changes, include the checks you ran. For bug fixes, include a regression check that exercises the reported behavior where practical.

## Commits and Pull Requests

Use a short, imperative commit subject such as `Document local setup`. In the pull request, explain what changed and why, link the relevant issue if one exists, and list the checks you ran. Include screenshots for visible UI changes.

## Agent Instructions

When a request includes `/graphify`, open the installed Graphify skill and follow its instructions before taking other steps.
