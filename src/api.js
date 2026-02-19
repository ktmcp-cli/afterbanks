import axios from 'axios';
import { getConfig } from './config.js';

const BASE_URL = 'https://api.afterbanks.com';

function getServiceKey() {
  const serviceKey = getConfig('serviceKey');
  if (!serviceKey) {
    throw new Error('Service key not configured. Run: afterbanks config set serviceKey YOUR_SERVICE_KEY');
  }
  return serviceKey;
}

function handleApiError(error) {
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;
    if (status === 401 || status === 403) {
      throw new Error('Authentication failed. Check your service key: afterbanks config set serviceKey YOUR_KEY');
    } else if (status === 429) {
      throw new Error('Rate limit exceeded. Please wait before retrying.');
    } else if (status === 404) {
      throw new Error('Resource not found.');
    } else {
      const message = data?.error || data?.message || data?.description || JSON.stringify(data);
      throw new Error(`API Error (${status}): ${message}`);
    }
  } else if (error.request) {
    throw new Error('No response from Afterbanks API. Check your internet connection.');
  } else {
    throw error;
  }
}

function getHeaders() {
  return {
    'servicekey': getServiceKey(),
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };
}

async function apiGet(path, params = {}) {
  try {
    const response = await axios.get(`${BASE_URL}${path}`, {
      headers: getHeaders(),
      params
    });
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

async function apiPost(path, data = {}) {
  try {
    const response = await axios.post(`${BASE_URL}${path}`, data, {
      headers: getHeaders()
    });
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

// ============================================================
// ACCOUNTS
// ============================================================

export async function listAccounts(params = {}) {
  return await apiGet('/V3/', { service: 'ACCOUNTS', ...params });
}

export async function getAccount(accountId) {
  const accounts = await listAccounts();
  const list = Array.isArray(accounts) ? accounts : accounts?.data || [];
  return list.find(a => a.accountNumber === accountId || a.id === accountId) || null;
}

export async function getBalance(accountId) {
  const account = await getAccount(accountId);
  if (!account) throw new Error(`Account not found: ${accountId}`);
  return {
    accountId,
    balance: account.balance,
    currency: account.currency,
    description: account.description
  };
}

// ============================================================
// TRANSACTIONS
// ============================================================

export async function listTransactions({ accountId, startDate, endDate } = {}) {
  const params = { service: 'TRANSACTIONS' };
  if (accountId) params.account = accountId;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  return await apiGet('/V3/', params);
}

export async function getTransaction(transactionId) {
  const transactions = await listTransactions();
  const list = Array.isArray(transactions) ? transactions : transactions?.data || [];
  return list.find(t => t.id === transactionId) || null;
}

// ============================================================
// PAYMENTS
// ============================================================

export async function createPayment({ fromAccount, toAccount, amount, currency, description }) {
  return await apiPost('/V3/payments', {
    fromAccount,
    toAccount,
    amount,
    currency,
    description
  });
}

export async function getPaymentStatus(paymentId) {
  return await apiGet(`/V3/payments/${paymentId}`);
}
