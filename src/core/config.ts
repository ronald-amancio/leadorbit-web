const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim()

if (!configuredApiUrl && import.meta.env.PROD) {
  throw new Error('VITE_API_BASE_URL is required for production builds.')
}

export const appConfig = Object.freeze({
  apiBaseUrl: (configuredApiUrl || 'http://localhost:5184').replace(/\/$/, ''),
  inactivityTimeoutMs: 5 * 60 * 1000,
  requestTimeoutMs: 15_000,
})

