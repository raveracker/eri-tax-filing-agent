# Repository Guidelines

## Project Structure & Module Organization
This repository contains:
- `api-docs/` — Markdown API documentation and JSON schemas for India's ERI tax filing APIs
- `api-docs-pdf/` — Vendor-delivered PDF versions
- `openapi/` — OpenAPI 3.0.3 YAML specifications (6 specs, one per agent)
- `agents/` — Agent architecture documentation
- `src/` — TypeScript AI agent orchestrator source code

### Source Code Layout (`src/`)
- `index.ts` — CLI entry point (readline conversation loop)
- `config.ts` — Environment config with zod validation
- `types/` — TypeScript type definitions (envelope, session, tools)
- `core/` — Infrastructure (envelope building, HTTP client, auth, DSC signing)
- `agents/` — 6 agent classes + base class + registry
- `orchestrator/` — Claude conversation loop, tool routing, system prompt, workflow state
- `testing/` — Mock server, dry-run interceptor, fixture JSON files

## Build, Test, and Development Commands
```bash
npm install          # Install dependencies
npm run dev          # Run the CLI agent (tsx src/index.ts)
npm test             # Run unit tests (vitest)
npm run build        # TypeScript compilation
npm run mock-server  # Start mock API server on port 3001
```

Set `DRY_RUN=true` in `.env` to run the CLI without making real API calls.

## Coding Style & Naming Conventions
- TypeScript: strict mode, ES2022 target, Node16 module resolution
- File names: kebab-case for all source files
- Tool names: `agent.operation` pattern (e.g., `auth.login`, `returns.submitItr`)
- Markdown: clear section headings, bullet lists for parameters
- JSON: two-space indentation

## Testing Guidelines
- Unit tests in `src/tests/` using vitest
- Test coverage: envelope encoding, signing, agent tool definitions, workflow state machine, system prompt
- Mock server in `src/testing/mock-server.ts` for end-to-end testing
- Dry-run mode for conversation testing without API calls

## Security & Configuration Tips
- Never commit `.env` with real credentials
- DSC private keys should be referenced by path, not embedded
- The `NoopSigner` is for testing only — production requires `DscSigner` with a real key
- All API payloads are base64 encoded and DSC signed before transmission
