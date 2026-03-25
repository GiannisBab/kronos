# Contributing to Kronos

Thank you for your interest in contributing to Kronos! This guide will help you get started.

## Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/GiannisBab/kronos.git
   cd kronos
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Copy the environment file:
   ```bash
   cp .env.example .env.local
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```

## Development Workflow

1. Create a new branch from `main`:
   ```bash
   git checkout -b feat/my-feature
   ```
2. Make your changes
3. Run checks before committing:
   ```bash
   npm run lint
   npm run typecheck
   npm run build
   ```
4. Commit your changes with a descriptive message
5. Push to your fork and open a pull request

## Branch Naming

- `feat/` - new features
- `fix/` - bug fixes
- `docs/` - documentation changes
- `refactor/` - code refactoring
- `chore/` - maintenance tasks

## Commit Messages

Use clear, concise commit messages that describe what and why:

```
feat: add weekly activity heatmap to dashboard
fix: correct timezone offset in date range picker
docs: add self-hosting guide to README
```

## Code Style

- Code is formatted with [Prettier](https://prettier.io) - run `npm run format` before committing
- Linting is handled by [ESLint](https://eslint.org) - run `npm run lint` to check
- TypeScript strict mode is enabled - ensure `npm run typecheck` passes

## Pull Requests

- Keep PRs focused on a single change
- Provide a clear description of what the PR does and why
- Link any related issues
- Make sure all checks pass (`lint`, `typecheck`, `build`)

## Reporting Bugs

Open an issue with:

- A clear title and description
- Steps to reproduce the bug
- Expected vs. actual behavior
- Your environment (browser, OS, Node version)

## Suggesting Features

Open an issue describing:

- The problem the feature would solve
- Your proposed solution
- Any alternatives you've considered

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
