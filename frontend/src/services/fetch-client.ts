/**
 * Fetch Client - PGC Platform
 * A secure, lightweight wrapper around the native Fetch API.
 * Handles base URL, JSON parsing, and standard error logic.
 */

const BASE_URL = 'http://localhost:8000/api/v1';

export type FetchOptions = RequestInit & {
  params?: Record<string, string | number | boolean>;
};

export class ApiError extends Error {
  public status: number;
  public detail?: any;

  constructor(status: number, message: string, detail?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
    // 🔍 Log the details to the console for easier V1 debugging
    console.error(`[PGC API ERROR ${status}]:`, message, detail);
  }
}

async function request<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { params, ...init } = options;

  // 1. Construct URL with query parameters
  const url = new URL(`${BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });
  }

  // 2. Set default headers (JSON + Credentials for Cookies)
  const headers = new Headers(init.headers);
  
  // 🛡️ Inject Bearer Token if available
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // 3. Native Fetch Call
  const response = await fetch(url.toString(), {
    ...init,
    headers,
    credentials: 'include', // 🛡️ Essential for HttpOnly JWT/Refresh Cookies
  });

  // 4. Handle Response
  let data: any = null;
  const contentType = response.headers.get('content-type');
  if (contentType?.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.detail || 'Une erreur est survenue lors de la requête API.',
      data
    );
  }

  return data as T;
}

let accessToken: string | null = null;

export const fetchClient = {
  setToken: (token: string | null) => {
    accessToken = token;
  },
  get: <T>(url: string, options?: FetchOptions) => request<T>(url, { ...options, method: 'GET' }),
  post: <T>(url: string, body?: any, options?: FetchOptions) =>
    request<T>(url, { ...options, method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(url: string, body?: any, options?: FetchOptions) =>
    request<T>(url, { ...options, method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(url: string, options?: FetchOptions) =>
    request<T>(url, { ...options, method: 'DELETE' }),
};
