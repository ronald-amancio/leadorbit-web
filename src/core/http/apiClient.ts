import { appConfig } from '../config'
import { tokenVault } from '../security/tokenVault'

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly validationErrors?: Record<string, string[]>,
  ) {
    super(message)
  }
}

type ApiOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
  anonymous?: boolean
}

let refreshRequest: Promise<boolean> | null = null

async function refreshSession(): Promise<boolean> {
  const current = tokenVault.get()
  if (!current?.refreshToken) return false

  refreshRequest ??= fetch(`${appConfig.apiBaseUrl}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ refreshToken: current.refreshToken }),
  }).then(async response => {
    if (!response.ok) return false
    tokenVault.set(await response.json())
    return true
  }).catch(() => false).finally(() => { refreshRequest = null })

  return refreshRequest
}

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), appConfig.requestTimeoutMs)
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  headers.set('X-Requested-With', 'LeadOrbitWeb')
  if (options.body !== undefined) headers.set('Content-Type', 'application/json')

  const token = tokenVault.get()?.accessToken
  if (!options.anonymous && token) headers.set('Authorization', `Bearer ${token}`)

  const execute = () => fetch(`${appConfig.apiBaseUrl}${path}`, {
    ...options,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    credentials: 'omit',
    signal: controller.signal,
  })

  try {
    let response = await execute()
    if (response.status === 401 && !options.anonymous && await refreshSession()) {
      headers.set('Authorization', `Bearer ${tokenVault.get()!.accessToken}`)
      response = await execute()
    }

    if (response.status === 204) return undefined as T
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new ApiError(
        payload.title || 'The request could not be completed.',
        response.status,
        payload.errors,
      )
    }
    return payload as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('The server took too long to respond.', 408)
    }
    throw new ApiError('Unable to connect to the Lead Orbit API.', 0)
  } finally {
    window.clearTimeout(timeout)
  }
}

