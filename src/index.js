import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, isConfigured, getAllConfig } from './config.js';
import {
  listAccounts,
  getAccount,
  getBalance,
  listTransactions,
  getTransaction,
  createPayment,
  getPaymentStatus
} from './api.js';

const program = new Command();

// ============================================================
// Helpers
// ============================================================

function printSuccess(message) {
  console.log(chalk.green('✓') + ' ' + message);
}

function printError(message) {
  console.error(chalk.red('✗') + ' ' + message);
}

function printTable(data, columns) {
  if (!data || data.length === 0) {
    console.log(chalk.yellow('No results found.'));
    return;
  }
  const widths = {};
  columns.forEach(col => {
    widths[col.key] = col.label.length;
    data.forEach(row => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      if (val.length > widths[col.key]) widths[col.key] = val.length;
    });
    widths[col.key] = Math.min(widths[col.key], 40);
  });
  const header = columns.map(col => col.label.padEnd(widths[col.key])).join('  ');
  console.log(chalk.bold(chalk.cyan(header)));
  console.log(chalk.dim('─'.repeat(header.length)));
  data.forEach(row => {
    const line = columns.map(col => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      return val.substring(0, widths[col.key]).padEnd(widths[col.key]);
    }).join('  ');
    console.log(line);
  });
  console.log(chalk.dim(`\n${data.length} result(s)`));
}

function printJson(data) {
  console.log(JSON.stringify(data, null, 2));
}

async function withSpinner(message, fn) {
  const spinner = ora(message).start();
  try {
    const result = await fn();
    spinner.stop();
    return result;
  } catch (error) {
    spinner.stop();
    throw error;
  }
}

function requireAuth() {
  if (!isConfigured()) {
    printError('Afterbanks service key not configured.');
    console.log('\nRun the following to configure:');
    console.log(chalk.cyan('  afterbanks config set serviceKey YOUR_SERVICE_KEY'));
    process.exit(1);
  }
}

// ============================================================
// Program metadata
// ============================================================

program
  .name('afterbanks')
  .description(chalk.bold('Afterbanks CLI') + ' - Open banking from your terminal')
  .version('1.0.0');

// ============================================================
// CONFIG
// ============================================================

const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--service-key <key>', 'Afterbanks service key')
  .action((options) => {
    if (options.serviceKey) {
      setConfig('serviceKey', options.serviceKey);
      printSuccess('Service key set');
    } else {
      printError('No options provided. Use --service-key');
    }
  });

configCmd
  .command('get')
  .description('Get a configuration value')
  .argument('<key>', 'Config key to retrieve')
  .action((key) => {
    const value = getConfig(key);
    if (value === undefined || value === null || value === '') {
      console.log(chalk.yellow(`${key}: not set`));
    } else {
      const masked = key.toLowerCase().includes('key') ? '*'.repeat(8) : value;
      console.log(`${key}: ${chalk.green(masked)}`);
    }
  });

configCmd
  .command('list')
  .description('List all configuration values')
  .action(() => {
    const all = getAllConfig();
    console.log(chalk.bold('\nAfterbanks CLI Configuration\n'));
    console.log('Service Key:', all.serviceKey ? chalk.green('*'.repeat(8)) : chalk.red('not set'));
    console.log('');
  });

// ============================================================
// ACCOUNTS
// ============================================================

const accountsCmd = program.command('accounts').description('Manage bank accounts');

accountsCmd
  .command('list')
  .description('List all connected bank accounts')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching accounts...', () => listAccounts());
      if (options.json) { printJson(data); return; }
      const list = Array.isArray(data) ? data : (data?.accounts || data?.data || []);
      printTable(list, [
        { key: 'accountNumber', label: 'Account Number' },
        { key: 'description', label: 'Description' },
        { key: 'balance', label: 'Balance', format: (v) => v !== undefined ? String(v) : 'N/A' },
        { key: 'currency', label: 'Currency' },
        { key: 'bank', label: 'Bank' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

accountsCmd
  .command('get <account-id>')
  .description('Get details for a specific account')
  .option('--json', 'Output as JSON')
  .action(async (accountId, options) => {
    requireAuth();
    try {
      const account = await withSpinner('Fetching account...', () => getAccount(accountId));
      if (!account) { printError('Account not found'); process.exit(1); }
      if (options.json) { printJson(account); return; }
      console.log(chalk.bold('\nAccount Details\n'));
      console.log('Account Number:', chalk.cyan(account.accountNumber || accountId));
      console.log('Description:   ', account.description || 'N/A');
      console.log('Balance:       ', chalk.bold(account.balance ?? 'N/A'), account.currency || '');
      console.log('Bank:          ', account.bank || 'N/A');
      console.log('IBAN:          ', account.iban || 'N/A');
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

accountsCmd
  .command('balance <account-id>')
  .description('Get the balance for a specific account')
  .option('--json', 'Output as JSON')
  .action(async (accountId, options) => {
    requireAuth();
    try {
      const result = await withSpinner('Fetching balance...', () => getBalance(accountId));
      if (options.json) { printJson(result); return; }
      console.log(chalk.bold('\nAccount Balance\n'));
      console.log('Account:  ', chalk.cyan(accountId));
      console.log('Balance:  ', chalk.bold(chalk.green(String(result.balance ?? 'N/A'))), result.currency || '');
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// TRANSACTIONS
// ============================================================

const transactionsCmd = program.command('transactions').description('View bank transactions');

transactionsCmd
  .command('list')
  .description('List transactions for a bank account')
  .option('--account <id>', 'Account ID to filter transactions')
  .option('--from <date>', 'Start date (YYYY-MM-DD)')
  .option('--to <date>', 'End date (YYYY-MM-DD)')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching transactions...', () =>
        listTransactions({ accountId: options.account, startDate: options.from, endDate: options.to })
      );
      if (options.json) { printJson(data); return; }
      const list = Array.isArray(data) ? data : (data?.transactions || data?.data || []);
      printTable(list, [
        { key: 'id', label: 'ID' },
        { key: 'date', label: 'Date' },
        { key: 'amount', label: 'Amount', format: (v) => v !== undefined ? String(v) : 'N/A' },
        { key: 'currency', label: 'Currency' },
        { key: 'description', label: 'Description' },
        { key: 'category', label: 'Category' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

transactionsCmd
  .command('get <transaction-id>')
  .description('Get details for a specific transaction')
  .option('--json', 'Output as JSON')
  .action(async (transactionId, options) => {
    requireAuth();
    try {
      const tx = await withSpinner('Fetching transaction...', () => getTransaction(transactionId));
      if (!tx) { printError('Transaction not found'); process.exit(1); }
      if (options.json) { printJson(tx); return; }
      console.log(chalk.bold('\nTransaction Details\n'));
      console.log('ID:          ', chalk.cyan(tx.id || transactionId));
      console.log('Date:        ', tx.date || 'N/A');
      console.log('Amount:      ', chalk.bold(String(tx.amount ?? 'N/A')), tx.currency || '');
      console.log('Description: ', tx.description || 'N/A');
      console.log('Category:    ', tx.category || 'N/A');
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// PAYMENTS
// ============================================================

const paymentsCmd = program.command('payments').description('Manage bank payments');

paymentsCmd
  .command('create')
  .description('Create a new bank payment')
  .requiredOption('--from <account>', 'Source account ID')
  .requiredOption('--to <account>', 'Destination account ID or IBAN')
  .requiredOption('--amount <amount>', 'Payment amount')
  .requiredOption('--currency <currency>', 'Currency code (e.g. EUR, USD)')
  .option('--description <desc>', 'Payment description/reference')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const payment = await withSpinner('Creating payment...', () =>
        createPayment({
          fromAccount: options.from,
          toAccount: options.to,
          amount: parseFloat(options.amount),
          currency: options.currency,
          description: options.description
        })
      );
      if (options.json) { printJson(payment); return; }
      printSuccess('Payment created successfully');
      console.log('Payment ID:  ', chalk.cyan(payment.id || payment.paymentId || 'N/A'));
      console.log('Status:      ', payment.status || 'pending');
      console.log('Amount:      ', `${options.amount} ${options.currency}`);
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

paymentsCmd
  .command('status <payment-id>')
  .description('Get the status of a payment')
  .option('--json', 'Output as JSON')
  .action(async (paymentId, options) => {
    requireAuth();
    try {
      const status = await withSpinner('Fetching payment status...', () => getPaymentStatus(paymentId));
      if (options.json) { printJson(status); return; }
      console.log(chalk.bold('\nPayment Status\n'));
      console.log('Payment ID:  ', chalk.cyan(paymentId));
      const s = status?.status || 'unknown';
      const statusColor = s === 'completed' ? chalk.green : s === 'failed' ? chalk.red : chalk.yellow;
      console.log('Status:      ', statusColor(s));
      if (status?.amount) console.log('Amount:      ', String(status.amount), status.currency || '');
      if (status?.created_at) console.log('Created:     ', status.created_at);
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// Parse
// ============================================================

program.parse(process.argv);

if (process.argv.length <= 2) {
  program.help();
}
