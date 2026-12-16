const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function login(email, password) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error('Could not connect to the server. Please try again.');
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('The server returned an invalid response.');
  }

  if (!response.ok) {
    throw new Error(data.message || 'Login failed. Check your email and password.');
  }

  if (!data.token || !data.user) {
    throw new Error('The server response is missing login information.');
  }

  return data;
}
