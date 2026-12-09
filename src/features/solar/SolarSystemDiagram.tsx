import { BatteryCharging, Cable, CircuitBoard, ShieldCheck, SunMedium, Zap } from 'lucide-react'

const components=[
  {icon:<SunMedium/>,name:'15 × 550 W Solar Panels',detail:'8.25 kWp monocrystalline roof array with typhoon-rated mounting rails.'},
  {icon:<ShieldCheck/>,name:'DC Protection',detail:'PV isolator, string fuses, Type 2 DC surge protection and grounded combiner.'},
  {icon:<Zap/>,name:'8 kW Hybrid Inverter',detail:'MPPT hybrid inverter with VECO/grid input, EPS backup and mobile monitoring.'},
  {icon:<BatteryCharging/>,name:'10.2 kWh LiFePO₄ Battery',detail:'51.2 V battery bank with BMS, DC breaker and ventilated enclosure.'},
  {icon:<CircuitBoard/>,name:'AC Distribution',detail:'Main AC isolator, Type 2 AC SPD, RCBO protection and essential-load subpanel.'},
  {icon:<Cable/>,name:'Cabling & Grounding',detail:'UV-rated PV cable, battery cable, conduits, labels and dedicated earth bonding.'},
]
export function SolarSystemDiagram(){return <article className="panel system-diagram"><div><span>SYSTEM INSTALLATION</span><h2>Recommended setup diagram</h2><p>Conceptual component flow. A licensed electrical engineer must confirm final sizing, protection and local-code compliance.</p></div><div className="system-flow">{components.map((item,index)=><div className="system-node interactive-card" key={item.name}><i>{item.icon}</i><b>{index+1}</b><strong>{item.name}</strong><p>{item.detail}</p></div>)}</div></article>}

