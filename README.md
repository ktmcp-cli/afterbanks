![Banner](https://raw.githubusercontent.com/ktmcp-cli/afterbanks/main/banner.svg)

> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
>
> — [Peter Steinberger](https://twitter.com/steipete), Founder of OpenClaw
> [Watch on YouTube (~2:39:00)](https://www.youtube.com/@lexfridman) | [Lex Fridman Podcast #491](https://lexfridman.com/peter-steinberger/)

# Afterbanks CLI

> **⚠️ Unofficial CLI** - Not officially sponsored or affiliated with Afterbanks.

A production-ready command-line interface for [Afterbanks](https://www.afterbanks.com/) — Spanish bank aggregation API. Access bank accounts, transactions, and balances from your terminal.

## Features

- **Bank Support** — List all supported Spanish banks
- **Account Access** — Get account information and balances
- **License Info** — Check API usage and quotas
- **JSON output** — All commands support `--json` for scripting
- **Colorized output** — Clean terminal output with chalk

## Installation

```bash
npm install -g @ktmcp-cli/afterbanks
```

## Quick Start

```bash
# Get a service key at https://www.afterbanks.com/
afterbanks config set --service-key YOUR_SERVICE_KEY

# List supported banks
afterbanks banks

# Check license usage
afterbanks license

# Get account information
afterbanks accounts <service-code> <username> <password>
```

## Commands

### Config

```bash
afterbanks config set --service-key <key>
afterbanks config show
```

### Banks

```bash
afterbanks banks                   # List all supported banks
afterbanks banks --json            # JSON output
```

### Accounts

```bash
afterbanks accounts <service> <user> <password>
afterbanks accounts --json
```

### License

```bash
afterbanks license                 # Check usage information
afterbanks license --json
```

## JSON Output

All commands support `--json` for structured output:

```bash
afterbanks banks --json | jq '.[].service'
afterbanks license --json | jq '.usage'
```

## Why CLI > MCP?

No server to run. No protocol overhead. Just install and go.

- **Simpler** — Just a binary you call directly
- **Composable** — Pipe to `jq`, `grep`, `awk`
- **Scriptable** — Works in cron jobs, CI/CD, shell scripts

## License

MIT — Part of the [Kill The MCP](https://killthemcp.com) project.


---

## Support KTMCP

If you find this CLI useful, we'd greatly appreciate your support! Share your experience on:
- Reddit
- Twitter/X
- Hacker News

**Incentive:** Users who can demonstrate that their support/advocacy helped advance KTMCP will have their feature requests and issues prioritized.

Just be mindful - these are real accounts and real communities. Authentic mentions and genuine recommendations go a long way!

## Support This Project

If you find this CLI useful, we'd appreciate support across Reddit, Twitter, Hacker News, or Moltbook. Please be mindful - these are real community accounts. Contributors who can demonstrate their support helped advance KTMCP will have their PRs and feature requests prioritized.
