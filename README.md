# Lead Orbit Web

Responsive React and TypeScript portal for Lead Orbit customers, sales staff and administrators.

The web client consumes the shared ASP.NET Core API. It must never connect directly to MySQL or contain Brevo/database secrets.

## Run locally

```powershell
npm install
npm run dev
```

Default development URL: `http://localhost:5174`.

## Security baseline

- Access and refresh tokens are held in memory, never localStorage or sessionStorage.
- Authenticated requests use short-lived bearer access tokens and automatic refresh rotation.
- Sessions close after five minutes without user activity.
- Requests have a 15-second timeout and return sanitized user-facing errors.
- Production builds require an explicit `VITE_API_BASE_URL`.
- The document applies a restrictive Content Security Policy. Inline styles remain
  enabled for Vite development and responsive React style attributes; inline scripts,
  frames, plugins and third-party form submissions remain blocked.
- The API controls allowed web origins through its `Cors:AllowedOrigins` allowlist.

Because credentials are intentionally volatile, refreshing the browser signs the user out.

## Related repositories

- API: https://github.com/ronald-amancio/leadorbit-api
- Mobile: https://github.com/ronald-amancio/leadorbit-mobile
