# Afterbanks CLI - Agent Guide

This CLI provides access to Afterbanks' Spanish bank aggregation API.

## Authentication

Service key required. Get one at: https://www.afterbanks.com/

```bash
afterbanks config set --service-key YOUR_SERVICE_KEY
```

## Common Operations

### List Supported Banks

```bash
afterbanks banks --json
```

### Get Account Information

```bash
# Get account data (requires bank credentials)
afterbanks accounts <service-code> <username> <password> --json
```

### Check License Usage

```bash
afterbanks license --json
```

## Usage Patterns

All commands support `--json` for machine-readable output. Perfect for:
- Financial dashboards
- Account aggregation services
- Personal finance tools
- Banking automation

## Security Note

Bank credentials are never stored. They're only used for the immediate API call.

## Error Handling

- Returns exit code 0 on success
- Returns exit code 1 on error
- Use `--json` and check exit codes in scripts
