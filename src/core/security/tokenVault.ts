type TokenSet = {
  accessToken: string
  refreshToken: string
  expiresAt: string
}

let tokens: TokenSet | null = null

// Tokens intentionally remain in memory. A browser refresh requires a new login,
// preventing long-lived bearer credentials from being exposed through web storage.
export const tokenVault = Object.freeze({
  get: () => tokens,
  set: (value: TokenSet) => { tokens = { ...value } },
  clear: () => { tokens = null },
})

