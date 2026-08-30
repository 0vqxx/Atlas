# Atlas

**Autonomous engineering, on command.**

Atlas is Forge's autonomous engineering agent. It reads your codebase, plans changes, edits files, runs tests, and iterates until the work is done.

---

## What Atlas Does

Atlas is not a chatbot. It's an autonomous engineer that works inside your terminal.

```
$ atlas
Atlas  •  Autonomous engineering agent

› Fix the authentication bug and run the tests.

  I'll inspect the authentication flow first.

  ▸ Reading src/auth/session.ts
    [248 lines]

  ▸ Reading src/auth/middleware.ts
    [156 lines]

  Found the issue. The session middleware refreshes expired tokens
  before checking the blacklist. I'll patch the order of operations
  and run the auth test suite.

  ▸ Editing src/auth/middleware.ts
    +12 -3 lines

  ▸ Running npm test -- --grep auth
    ✓ 14 passing  ✗ 0 failing

  Done. All auth tests passing.
```

Atlas works by following an engineering loop:

**Understand → Inspect → Plan → Execute → Observe → Test → Fix → Verify**

It doesn't stop when it generates code. It keeps going until the task is actually complete.

---

## Features

### Autonomous Engineering
- Understands repositories and project structure
- Plans complex tasks with multiple steps
- Edits files, runs commands, reads output
- Debugs failures and iterates automatically
- Creates commits with clean diffs

### Model Agnostic
Atlas works with any model through Forge's provider system:
- Claude (Anthropic)
- GPT (OpenAI)
- Gemini (Google)
- DeepSeek, Mistral, GLM, MiniMax, Arc
- Any OpenAI-compatible API

### Deep Git Integration
- Status, diff, log, branches
- Automatic commits with descriptive messages
- Conflict detection and merge awareness
- Clean diff/review experience

### Skills Ecosystem
```
.atlas/
  skills/
    frontend/
    backend/
    testing/
    devops/
```
Install community skills, create your own, share with your team.

### MCP Support
- Local and remote MCP servers
- Tools, resources, and prompts
- Per-project and global configuration
- Automatic tool discovery

### Persistent Memory
Atlas remembers across sessions:
- Project conventions and architecture
- Your preferences and workflow
- Previous solutions and known issues
- Important commands and configurations

### Permission System
Three levels of autonomy:
- **Ask**: Atlas confirms before sensitive operations
- **Auto**: Normal dev operations run automatically
- **Full**: Autonomous mode with safety guardrails

---

## Install

```bash
npm install -g @forge/atlas
```

Or run directly:

```bash
npx @forge/atlas
```

## Quick Start

```bash
# Interactive mode
atlas

# One-shot mode
atlas "add error handling to the API routes"

# Initialize project configuration
atlas init

# Use a specific model
atlas --model gpt-4o
```

## Configuration

Global config: `~/.atlas/config.yaml`

```yaml
model: claude-sonnet-4-20250514
provider: anthropic
permission_mode: auto
```

Project config: `.atlas/config.yaml`

```yaml
model: gpt-4o
provider: openai
skills:
  - react-frontend
  - testing
```

## Commands

Type `/` in Atlas to open the command palette:

| Command | Description |
|---------|-------------|
| `/clear` | Clear conversation |
| `/compact` | Compact context window |
| `/model` | Switch model |
| `/skills` | Manage skills |
| `/mcp` | MCP servers |
| `/status` | Agent status |
| `/diff` | Show changes |
| `/commit` | Create commit |
| `/init` | Initialize project |
| `/help` | Show help |
| `/quit` | Exit Atlas |

## Architecture

```
Atlas (Agent)
  ↓
Forge (Platform)
  ↓
Model Router
  ↓
Claude / GPT / Gemini / DeepSeek / ...
```

Atlas is built as a TypeScript monorepo:

```
packages/
  core/     Agent loop, tools, providers, memory, skills, MCP
  tui/      Terminal interface (React/Ink)
  cli/      CLI entry point
```

---

## Forge Ecosystem

Atlas is part of Forge — the platform for building with AI.

```
Forge
├── Atlas        Autonomous engineering agent
├── Forge API    Model routing and management
├── Forge Studio Development environment
├── Forge CLI    Command-line tools
└── Forge Models Model library
```

---

## License

MIT

---

Built by [Forge](https://forgeapi.org)
# Atlas
