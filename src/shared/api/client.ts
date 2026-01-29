const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface ApiError extends Error {
  status: number;
  data?: any;
}

export async function fetchApi(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  // Cookies are sent automatically with credentials: 'include'
  // better-auth uses httpOnly cookies which cannot be accessed via JavaScript

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    const error = new Error(`API Error: ${response.statusText}`) as ApiError;
    error.status = response.status;
    try {
      error.data = await response.json();
    } catch {
      // Ignore JSON parse errors
    }
    throw error;
  }

  return response;
}

export async function fetchJson<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetchApi(endpoint, options);
  if (response.status === 204) {
    return null as T;
  }
  return response.json();
}
