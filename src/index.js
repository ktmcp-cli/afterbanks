import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, isConfigured } from './config.js';
import { getBanks, getAccountInfo, getLicenseInfo } from './api.js';

const program = new Command();

function printSuccess(message) {
  console.log(chalk.green('✓') + ' ' + message);
}

function printError(message) {
  console.error(chalk.red('✗') + ' ' + message);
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
    printError('Service key not configured.');
    console.log('\nRun the following to configure:');
    console.log(chalk.cyan('  afterbanks config set --service-key YOUR_KEY'));
    console.log('\nGet a service key at: https://www.afterbanks.com/');
    process.exit(1);
  }
}

program
  .name('afterbanks')
  .description(chalk.bold('Afterbanks CLI') + ' - Spanish bank aggregation from your terminal')
  .version('1.0.0');

// CONFIG
const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--service-key <key>', 'Set service key')
  .option('--base-url <url>', 'Set base URL (optional)')
  .action((options) => {
    const updates = {};
    if (options.serviceKey) updates.serviceKey = options.serviceKey;
    if (options.baseUrl) updates.baseUrl = options.baseUrl;

    setConfig(updates);
    printSuccess('Configuration updated');
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const config = getConfig();
    console.log(chalk.bold('\nCurrent configuration:'));
    console.log('  Service Key:', config.serviceKey ? chalk.green('✓ Set') : chalk.red('✗ Not set'));
    console.log('  Base URL:', config.baseUrl);
  });

// BANKS
program
  .command('banks')
  .description('List supported banks')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching supported banks...', getBanks);
      
      if (options.json) {
        printJson(data);
      } else {
        console.log(chalk.bold.cyan('\nSupported Banks:\n'));
        if (Array.isArray(data)) {
          data.forEach(bank => {
            console.log(`  ${chalk.yellow(bank.service || bank.name)} - ${bank.country || bank.fullname || ''}`);
          });
        } else {
          printJson(data);
        }
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ACCOUNTS
program
  .command('accounts')
  .description('Get account information')
  .argument('<service>', 'Bank service code')
  .argument('<user>', 'Bank username')
  .argument('<password>', 'Bank password')
  .option('--json', 'Output as JSON')
  .action(async (service, user, password, options) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching account information...', () => 
        getAccountInfo(service, user, password)
      );
      
      if (options.json) {
        printJson(data);
      } else {
        console.log(chalk.bold.cyan('\nAccount Information:\n'));
        printJson(data);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// LICENSE
program
  .command('license')
  .description('Get license usage information')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching license info...', getLicenseInfo);
      
      if (options.json) {
        printJson(data);
      } else {
        console.log(chalk.bold.cyan('\nLicense Information:\n'));
        printJson(data);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

program.parse();
