import { useMemo, useState, type FormEvent } from 'react'
import { ApiError } from './core/http/apiClient'
import { useAuth } from './features/auth/AuthProvider'
import {
  Bell, Calculator, ChevronDown, CircleDollarSign, FileText, Gauge, LayoutDashboard,
  Menu, Moon, MoreHorizontal, Package, PanelLeftClose, Search, Settings, Sun,
  Users, UserRoundSearch, Zap, CheckCircle2, Clock3, ArrowUpRight, Filter,
  Plus, Download, Send, ShieldCheck, Cloud, X,
} from 'lucide-react'

type Page = 'Dashboard' | 'Leads' | 'Customers' | 'Quotations' | 'Solar Planner' | 'Products' | 'Users' | 'Reports' | 'Settings'

const navigation: {name: Page; icon: typeof Gauge}[] = [
  { name: 'Dashboard', icon: LayoutDashboard }, { name: 'Leads', icon: UserRoundSearch },
  { name: 'Customers', icon: Users }, { name: 'Quotations', icon: FileText },
  { name: 'Solar Planner', icon: Calculator }, { name: 'Products', icon: Package },
  { name: 'Users', icon: ShieldCheck }, { name: 'Reports', icon: Gauge },
  { name: 'Settings', icon: Settings },
]

const leads = [
  ['Maria Santos','Residential - Cebu City','8.2 kWp','PHP 685,000','Qualified','Today, 2:00 PM'],
  ['Daniel Lim','Commercial - Mandaue','24.6 kWp','PHP 1,840,000','Proposal','Tomorrow'],
  ['Alyssa Cruz','Residential - Lapu-Lapu','5.5 kWp','PHP 438,000','New','Dec 12'],
  ['Roberto Tan','Industrial - Talisay','42.0 kWp','PHP 3,260,000','Negotiation','Dec 13'],
  ['Grace Villanueva','Residential - Consolacion','6.6 kWp','PHP 526,000','Qualified','Dec 14'],
]

export default function App() {
  const { user, login, logout } = useAuth()
  const [registering, setRegistering] = useState(false)
  const [page, setPage] = useState<Page>('Dashboard')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dark, setDark] = useState(true)
  if (!user) return <AuthScreen registering={registering} setRegistering={setRegistering} onLogin={login} dark={dark} toggleTheme={()=>setDark(!dark)}/>
  return <div className={dark ? 'app dark' : 'app'}>
    <aside className={`${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Zap size={22}/></div>{!collapsed && <div><strong>Lead Orbit</strong><span>Solar CRM</span></div>}<button className="mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <nav>{navigation.map(({name,icon:Icon}) => <button key={name} className={page===name?'active':''} onClick={()=>{setPage(name);setMobileOpen(false)}} title={name}><Icon size={20}/>{!collapsed&&<span>{name}</span>}{page===name&&<i/>}</button>)}</nav>
      <div className="support"><div className="support-icon"><Sun/></div>{!collapsed&&<><strong>Need support?</strong><span>Rico Orbit is ready to help.</span><button>Ask Rico</button></>}</div>
      <button className="collapse" onClick={()=>setCollapsed(!collapsed)}><PanelLeftClose size={18}/>{!collapsed&&'Collapse sidebar'}</button>
    </aside>
    <main>
      <header>
        <button className="menu" onClick={()=>setMobileOpen(true)}><Menu/></button>
        <div className="search"><Search size={19}/><input placeholder="Search leads, customers, quotations..."/><kbd>⌘ K</kbd></div>
        <div className="header-actions"><div className="sync"><span/>Synced</div><button aria-label="Change theme" onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}</button><button aria-label="Notifications" className="notification"><Bell/><b>3</b></button><button className="profile" onClick={logout} title="Sign out"><span>{user.name.split(' ').map(part=>part[0]).join('').slice(0,2).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.role}</small></div><ChevronDown size={16}/></button></div>
      </header>
      <div className="content">{page === 'Dashboard' ? <Dashboard setPage={setPage}/> : page === 'Leads' ? <Leads/> : page === 'Customers' ? <Customers/> : page === 'Quotations' ? <Quotations/> : page === 'Solar Planner' ? <Planner/> : <Generic page={page}/>}</div>
    </main>
  </div>
}

function AuthScreen({registering,setRegistering,onLogin,dark,toggleTheme}:{registering:boolean;setRegistering:(value:boolean)=>void;onLogin:(email:string,password:string)=>Promise<void>;dark:boolean;toggleTheme:()=>void}) {
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault()
    setError('')
    setBusy(true)
    const data=new FormData(event.currentTarget)
    try{await onLogin(String(data.get('email')||''),String(data.get('password')||''))}
    catch(reason){setError(reason instanceof ApiError||reason instanceof Error?reason.message:'Sign-in failed.')}
    finally{setBusy(false)}
  }
  return <div className={dark?'auth-page dark':'auth-page'}><section className="auth-visual"><div className="visual-orbit"><i/><b><Zap/></b></div><div className="auth-copy"><span>LEAD ORBIT SOLAR CRM</span><h1>Turn sunlight into<br/><em>lasting opportunity.</em></h1><p>Manage every customer, quotation and solar recommendation from one intelligent workspace.</p><div className="auth-proof"><div><strong>248</strong><span>Active leads</span></div><div><strong>₱18.4M</strong><span>Pipeline value</span></div><div><strong>31.8%</strong><span>Conversion</span></div></div></div></section><section className="auth-form-wrap"><button aria-label="Change theme" className="theme-toggle" onClick={toggleTheme}>{dark?<Sun/>:<Moon/>}</button><form className="auth-form" onSubmit={submit} noValidate><div className="auth-logo"><div className="brand-mark"><Zap/></div><div><strong>Lead Orbit</strong><span>Solar CRM</span></div></div><span className="eyebrow">{registering?'CREATE YOUR ACCOUNT':'WELCOME BACK'}</span><h2>{registering?'Start your solar journey':'Sign in to your workspace'}</h2><p>{registering?'Registration and email verification will be connected in the next implementation phase.':'Enter your details to continue to Lead Orbit.'}</p>{error&&<div className="form-error" role="alert">{error}</div>}<label>Email address<input name="email" type="email" inputMode="email" autoComplete="username" required maxLength={254} placeholder="name@company.com"/></label><label>Password<input name="password" type="password" autoComplete="current-password" required minLength={8} maxLength={128} placeholder="••••••••••••"/></label><div className="auth-options"><span>Sessions close after 5 minutes of inactivity.</span>{!registering&&<button type="button">Forgot password?</button>}</div><button className="primary auth-submit" type="submit" disabled={busy||registering}>{busy?'Signing in…':registering?'Registration coming next':'Sign in securely'} <ArrowUpRight/></button><div className="auth-switch">{registering?'Already have an account?':'New to Lead Orbit?'} <button type="button" onClick={()=>{setRegistering(!registering);setError('')}}>{registering?'Sign in':'Create an account'}</button></div><small className="secure-note"><ShieldCheck/> Bearer credentials stay in memory and are never written to browser storage.</small></form></section></div>
}

function PageTitle({eyebrow,title,description,action}: {eyebrow:string,title:string,description:string,action?:React.ReactNode}) {
  return <div className="page-title"><div><span>{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

function Dashboard({setPage}:{setPage:(p:Page)=>void}) {
  const metrics = [
    ['Active leads','248','+12.5%','this month',UserRoundSearch,'blue'], ['Pipeline value','₱18.4M','+8.2%','this month',CircleDollarSign,'yellow'],
    ['Quotations','64','18','awaiting approval',FileText,'violet'], ['Conversion rate','31.8%','+4.1%','vs last month',ArrowUpRight,'green'],
  ] as const
  return <>
    <PageTitle eyebrow="OPERATIONS OVERVIEW" title="Good morning, Ronald" description="Here’s what’s happening with your solar sales today." action={<><button className="secondary"><Download size={17}/> Export report</button><button className="primary" onClick={()=>setPage('Leads')}><Plus size={18}/> Add new lead</button></>}/>
    <section className="metrics">{metrics.map(([label,value,trend,note,Icon,color])=><article className="metric" key={label}><div className={`metric-icon ${color}`}><Icon/></div><span>{label}</span><strong>{value}</strong><p><em>{trend}</em> {note}</p><button><MoreHorizontal/></button></article>)}</section>
    <section className="dashboard-grid">
      <article className="panel pipeline"><PanelHeader title="Sales pipeline" subtitle="Lead movement across your pipeline" action="View pipeline"/><div className="funnel"><div style={{width:'100%'}}><span>New leads <b>86</b></span></div><div style={{width:'84%'}}><span>Qualified <b>64</b></span></div><div style={{width:'67%'}}><span>Proposal <b>41</b></span></div><div style={{width:'48%'}}><span>Negotiation <b>23</b></span></div><div style={{width:'29%'}}><span>Won <b>12</b></span></div></div><div className="conversion"><div><span>Lead-to-win conversion</span><strong>14.0%</strong></div><div><span>Average sales cycle</span><strong>21 days</strong></div><div><span>Average deal size</span><strong>₱742K</strong></div></div></article>
      <article className="panel revenue"><PanelHeader title="Revenue overview" subtitle="Closed and projected revenue" action="This year"/><div className="chart-label"><div><span>₱12.8M</span><small>Closed revenue</small></div><em>+18.2%</em></div><div className="bar-chart">{[30,42,36,58,48,67,60,78,70,88,81,96].map((v,i)=><i key={i} style={{height:`${v}%`}}><b style={{height:`${Math.max(v-20,10)}%`}}/></i>)}</div><div className="months"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div></article>
      <article className="panel recent"><PanelHeader title="Recent leads" subtitle="Latest prospects requiring attention" action="View all leads"/><LeadTable compact/></article>
      <article className="panel activity-panel"><PanelHeader title="Recent activity" subtitle="Latest updates from your team"/><div className="activity-list"><ActivityRow icon={<FileText/>} title="Quotation sent" text="QT-2026-184 · Maria Santos" time="8 min ago"/><ActivityRow icon={<CheckCircle2/>} title="Lead qualified" text="Daniel Lim · 24.6 kWp" time="28 min ago"/><ActivityRow icon={<Users/>} title="New customer profile" text="Alyssa Cruz" time="1 hr ago"/><ActivityRow icon={<Cloud/>} title="Mobile sync completed" text="128 records synchronized" time="2 hrs ago"/></div></article>
    </section>
  </>
}

function Leads(){const [query,setQuery]=useState('');const filtered=useMemo(()=>leads.filter(x=>x.join(' ').toLowerCase().includes(query.toLowerCase())),[query]);return <><PageTitle eyebrow="SALES PIPELINE" title="Leads" description="Track prospects, follow-ups and conversion opportunities." action={<button className="primary"><Plus size={18}/> Add new lead</button>}/><div className="toolbar"><div className="search wide"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search leads..."/></div><button className="secondary"><Filter size={17}/> Filter</button><button className="secondary">All stages <ChevronDown size={16}/></button></div><article className="panel table-panel"><LeadTable rows={filtered}/></article></>}

function Customers(){return <><PageTitle eyebrow="CUSTOMER DIRECTORY" title="Customers" description="Verified customers, properties and solar planning history." action={<button className="primary"><Plus size={18}/> Add customer</button>}/><div className="customer-grid">{leads.slice(0,4).map((x,i)=><article className="customer-card" key={x[0]}><div className={`avatar a${i}`}>{x[0].split(' ').map(n=>n[0]).join('')}</div><div><strong>{x[0]}</strong><span>{x[1]}</span></div><b className="verified"><CheckCircle2 size={14}/> Verified</b><dl><div><dt>Recommended</dt><dd>{x[2]}</dd></div><div><dt>Quote value</dt><dd>{x[3]}</dd></div></dl><button className="secondary">View profile</button></article>)}</div></>}

function Quotations(){return <><PageTitle eyebrow="QUOTATION MANAGEMENT" title="Solar quotations" description="Build, review, approve and deliver professional proposals." action={<button className="primary"><Plus size={18}/> New quotation</button>}/><section className="metrics compact-metrics"><Stat label="Draft" value="12"/><Stat label="Awaiting approval" value="18"/><Stat label="Sent" value="26"/><Stat label="Accepted" value="8"/></section><article className="panel quote-list">{leads.slice(0,4).map((x,i)=><div className="quote-row" key={x[0]}><div className="quote-icon"><FileText/></div><div><strong>QT-2026-{184-i}</strong><span>{x[0]} · {x[2]} Hybrid Solar</span></div><b>{x[3]}</b><span className={`status ${i===0?'proposal':i===1?'qualified':'new'}`}>{i===0?'Awaiting approval':i===1?'Sent':'Draft'}</span><div className="row-actions"><button><Download/></button><button><Send/></button><button><MoreHorizontal/></button></div></div>)}</article></>}

function Planner(){return <><PageTitle eyebrow="SYSTEM DESIGN" title="Solar planner" description="Create a data-driven recommendation from actual customer usage."/><div className="planner-layout"><article className="panel planner-form"><div className="steps"><b className="active">1<span>Usage</span></b><i/><b>2<span>Property</span></b><i/><b>3<span>System</span></b><i/><b>4<span>Recommendation</span></b></div><h2>Energy consumption</h2><p>Enter the customer’s recent electricity usage and target coverage.</p><label>Monthly consumption (kWh)<input defaultValue="450" type="number"/></label><label>Average monthly bill (PHP)<input defaultValue="6200" type="number"/></label><div className="field-row"><label>Region<select defaultValue="Philippines"><option>Philippines</option><option>Singapore</option><option>Malaysia</option></select></label><label>Target coverage<select defaultValue="90%"><option>70%</option><option>90%</option><option>100%</option></select></label></div><button className="primary full">Continue to property details <ArrowUpRight size={18}/></button></article><article className="recommendation"><div className="rec-glow"/><span>LIVE ESTIMATE</span><h2>Recommended system</h2><strong>8.2 <small>kWp</small></strong><p>15 × 550 W high-efficiency panels</p><dl><div><dt>Inverter</dt><dd>8 kW Hybrid</dd></div><div><dt>Battery</dt><dd>10.2 kWh LiFePO₄</dd></div><div><dt>Est. generation</dt><dd>980 kWh/mo</dd></div><div><dt>Monthly savings</dt><dd>₱5,620</dd></div></dl><div className="coverage"><span><b style={{width:'90%'}}/></span><small>90% target energy coverage</small></div></article></div></>}

function Generic({page}:{page:Page}){return <><PageTitle eyebrow="LEAD ORBIT" title={page} description={`${page} management for the Lead Orbit organization.`}/><article className="panel empty"><div className="metric-icon blue"><Settings/></div><h2>{page} workspace</h2><p>This responsive workspace is ready for the existing API contracts and organization-scoped data.</p><button className="primary">Configure {page.toLowerCase()}</button></article></>}

function PanelHeader({title,subtitle,action}:{title:string,subtitle:string,action?:string}){return <header className="panel-header"><div><h2>{title}</h2><p>{subtitle}</p></div>{action&&<button>{action}<ArrowUpRight size={15}/></button>}</header>}
function ActivityRow({icon,title,text,time}:{icon:React.ReactNode,title:string,text:string,time:string}){return <div className="activity-row"><i>{icon}</i><div><strong>{title}</strong><span>{text}</span></div><time>{time}</time></div>}
function Stat({label,value}:{label:string,value:string}){return <article className="metric mini"><span>{label}</span><strong>{value}</strong></article>}
function LeadTable({compact=false,rows=leads}:{compact?:boolean,rows?:string[][]}){return <div className="table"><div className="tr th"><span>Customer</span><span>System</span><span>Value</span><span>Stage</span>{!compact&&<span>Follow-up</span>}<span/></div>{rows.map((r,i)=><div className="tr" key={r[0]}><span className="person"><i>{r[0].split(' ').map(n=>n[0]).join('')}</i><b>{r[0]}<small>{r[1]}</small></b></span><span>{r[2]}</span><strong>{r[3]}</strong><span><em className={`status ${r[4].toLowerCase()}`}>{r[4]}</em></span>{!compact&&<span><Clock3 size={14}/>{r[5]}</span>}<button><MoreHorizontal/></button></div>)}</div>}
