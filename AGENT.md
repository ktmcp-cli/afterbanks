# Afterbanks CLI - AI Agent Guide

This CLI provides programmatic access to the Afterbanks Open Banking API.

## Quick Start for AI Agents

```bash
afterbanks config set --service-key YOUR_KEY
afterbanks accounts list
```

## Available Commands

### config
- `afterbanks config set --service-key <key>` - Set service key
- `afterbanks config get <key>` - Get config value
- `afterbanks config list` - Show all config

### accounts
- `afterbanks accounts list` - List all connected bank accounts
- `afterbanks accounts get <account-id>` - Get account details
- `afterbanks accounts balance <account-id>` - Get account balance

### transactions
- `afterbanks transactions list [--account <id>] [--from YYYY-MM-DD] [--to YYYY-MM-DD]` - List transactions
- `afterbanks transactions get <transaction-id>` - Get transaction details

### payments
- `afterbanks payments create --from <account> --to <account> --amount <n> --currency <code> [--description <text>]` - Create payment
- `afterbanks payments status <payment-id>` - Check payment status

## Tips for Agents

- All commands support `--json` for machine-readable output
- Filter transactions: `afterbanks transactions list --json | jq '[.[] | select(.amount < 0)]'`
- Always check payment status after creating a payment
