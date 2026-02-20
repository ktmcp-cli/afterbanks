import { getConfig } from './config.js';

async function request(endpoint, method = 'GET', body = null) {
  const config = getConfig();
  if (!config.serviceKey) {
    throw new Error('Service key not configured');
  }

  const url = `${config.baseUrl}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    'servicekey': config.serviceKey
  };

  const options = { method, headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API error: ${response.status} ${text}`);
  }

  return response.json();
}

export async function getBanks() {
  return request('/forms');
}

export async function getAccountInfo(service, user, password) {
  return request('/serviceV3', 'POST', {
    service,
    user,
    password
  });
}

export async function getLicenseInfo() {
  return request('/me', 'POST');
}
