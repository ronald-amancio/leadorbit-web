import { useCallback, useState, type FormEvent } from 'react'
import { ArrowUpRight, Moon, ShieldCheck, Sun, Zap } from 'lucide-react'
import { ApiError } from '../../core/http/apiClient'
import { GoogleSignIn, Turnstile } from './LoginSecurityWidgets'

const rememberedEmailKey = 'leadorbit.remembered-email'

export function AuthExperience({ registering, setRegistering, onLogin, onGoogleLogin, dark, toggleTheme }: {
  registering: boolean
  setRegistering: (value: boolean) => void
  onLogin: (email: string, password: string, turnstileToken?: string) => Promise<void>
  onGoogleLogin: (credential: string, turnstileToken?: string) => Promise<void>
  dark: boolean
  toggleTheme: () => void
}) {
  const remembered = window.localStorage.getItem(rememberedEmailKey) || ''
  const [email, setEmail] = useState(remembered)
  const [rememberEmail, setRememberEmail] = useState(Boolean(remembered))
  const [turnstileToken, setTurnstileToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const captureTurnstile = useCallback((token: string) => setTurnstileToken(token), [])

  const finish = (normalizedEmail: string) => {
    if (rememberEmail) window.localStorage.setItem(rememberedEmailKey, normalizedEmail)
    else window.localStorage.removeItem(rememberedEmailKey)
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setBusy(true)
    const data = new FormData(event.currentTarget)
    try { await onLogin(email, String(data.get('password') || ''), turnstileToken); finish(email.trim().toLowerCase()) }
    catch (reason) { setError(reason instanceof ApiError || reason instanceof Error ? reason.message : 'Sign-in failed.') }
    finally { setBusy(false) }
  }
  const googleLogin = useCallback(async (credential: string) => {
    setError(''); setBusy(true)
    try { await onGoogleLogin(credential, turnstileToken) }
    catch (reason) { setError(reason instanceof ApiError || reason instanceof Error ? reason.message : 'Google sign-in failed.') }
    finally { setBusy(false) }
  }, [onGoogleLogin, turnstileToken])

  return <div className={dark ? 'auth-page dark' : 'auth-page'}>
    <section className="auth-visual"><div className="visual-orbit"><i/><b><Zap/></b></div><div className="auth-copy"><span>LEAD ORBIT SOLAR CRM</span><h1>Turn sunlight into<br/><em>lasting opportunity.</em></h1><p>Manage every customer, quotation and solar recommendation from one intelligent workspace.</p><div className="auth-proof"><div><strong>248</strong><span>Active leads</span></div><div><strong>?18.4M</strong><span>Pipeline value</span></div><div><strong>31.8%</strong><span>Conversion</span></div></div></div></section>
    <section className="auth-form-wrap"><button aria-label="Change theme" className="theme-toggle" onClick={toggleTheme}>{dark ? <Sun/> : <Moon/>}</button><form className="auth-form" onSubmit={submit} noValidate>
      <div className="auth-logo"><div className="brand-mark"><Zap/></div><div><strong>Lead Orbit</strong><span>Solar CRM</span></div></div>
      <span className="eyebrow">{registering ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}</span><h2>{registering ? 'Start your solar journey' : 'Sign in to your workspace'}</h2><p>{registering ? 'Registration and email verification will be connected in the next implementation phase.' : 'Enter your details to continue to Lead Orbit.'}</p>
      {error && <div className="form-error" role="alert">{error}</div>}
      <label>Email address<input name="email" type="email" value={email} onChange={event => setEmail(event.target.value)} inputMode="email" autoComplete="username" required maxLength={254} placeholder="name@company.com"/></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required minLength={8} maxLength={128} placeholder=""/></label>
      <div className="auth-options"><label className="remember-option"><input type="checkbox" checked={rememberEmail} onChange={event => setRememberEmail(event.target.checked)}/><span>Remember my email<small>Use only on your personal device</small></span></label>{!registering && <button type="button">Forgot password?</button>}</div>
      <Turnstile onToken={captureTurnstile}/>
      <button className="primary auth-submit" type="submit" disabled={busy || registering}>{busy ? 'Signing in.' : registering ? 'Registration coming next' : 'Sign in securely'} <ArrowUpRight/></button>
      {!registering && <><div className="auth-divider"><span>or</span></div><GoogleSignIn onCredential={googleLogin}/></>}
      <div className="auth-switch">{registering ? 'Already have an account?' : 'New to Lead Orbit?'} <button type="button" onClick={() => { setRegistering(!registering); setError('') }}>{registering ? 'Sign in' : 'Create an account'}</button></div>
      <small className="secure-note"><ShieldCheck/> Only the email can be remembered. Passwords and bearer credentials are never stored in browser storage.</small>
    </form></section>
  </div>
}

