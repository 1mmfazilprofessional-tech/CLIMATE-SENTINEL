import React,{useEffect,useState} from 'react';
import {RefreshCw,Download,CalendarDays,AlertTriangle,ExternalLink} from 'lucide-react';

export default function DailyBriefing({region}){
 const [events,setEvents]=useState([]);
 const [observation,setObservation]=useState(null);
 const [loading,setLoading]=useState(false);
 const [updated,setUpdated]=useState(null);
 const [errors,setErrors]=useState([]);
 const coord=(value)=>{const n=parseFloat(value);return /[SW]/.test(value)?-n:n};
 const refresh=async()=>{
  setLoading(true);setErrors([]);
  const end=new Date();end.setUTCDate(end.getUTCDate()-2);
  const start=new Date(end);start.setUTCDate(start.getUTCDate()-6);
  const fmt=d=>d.toISOString().slice(0,10).replaceAll('-','');
  const lat=coord(region.lat),lon=coord(region.lon);
  const eonet='https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=7&limit=12';
  const power='https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,T2M_MIN,PRECTOTCORR&community=RE&longitude='+lon+'&latitude='+lat+'&start='+fmt(start)+'&end='+fmt(end)+'&format=JSON&time-standard=UTC';
  const [a,b]=await Promise.allSettled([
   fetch(eonet).then(r=>{if(!r.ok)throw Error('NASA EONET unavailable');return r.json()}),
   fetch(power).then(r=>{if(!r.ok)throw Error('NASA POWER unavailable');return r.json()})
  ]);
  const problems=[];
  if(a.status==='fulfilled')setEvents(a.value.events||[]);else problems.push('NASA EONET event feed unavailable.');
  if(b.status==='fulfilled'){
   const p=b.value.properties?.parameter||{},dates=Object.keys(p.T2M_MAX||{}).filter(k=>p.T2M_MAX[k]!==-999),date=dates.at(-1);
   setObservation(date?{date,max:p.T2M_MAX[date],min:p.T2M_MIN?.[date],rain:p.PRECTOTCORR?.[date]}:null);
  }else problems.push('NASA POWER daily climate data unavailable.');
  setErrors(problems);setUpdated(new Date());setLoading(false);
 };
 useEffect(()=>{refresh()},[region.name]);
 const exportBrief=()=>{
  const rows=['CLIMATE SENTINEL — DAILY INTELLIGENCE BRIEF','Generated: '+(updated?.toISOString()||'Not refreshed'),'Region: '+region.name,'NASA POWER observation: '+(observation?JSON.stringify(observation):'Unavailable'),'NASA EONET open events (7 days):',...events.map(e=>'- '+e.title+' | '+(e.categories||[]).map(c=>c.title).join(', ')),'Sources: NASA EONET v3; NASA POWER Daily API'];
  const url=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/plain'})),a=document.createElement('a');a.href=url;a.download='climate-sentinel-daily-brief.txt';a.click();URL.revokeObjectURL(url);
 };
 return <section className="daily-section" id="daily-brief">
  <div className="daily-heading"><div><div className="eyebrow">DAILY CLIMATE INTELLIGENCE · LIVE SOURCES</div><h2>What changed on Earth today?</h2><p>Refresh NASA active natural-event reports and the latest available daily climate observation for the selected region.</p></div>
   <div className="daily-actions"><button className="daily-btn" onClick={refresh} disabled={loading}><RefreshCw size={15} className={loading?'spin':''}/>{loading?'Updating…':'Refresh daily update'}</button><button className="daily-btn secondary" onClick={exportBrief} disabled={!updated}><Download size={15}/>Export brief</button></div>
  </div>
  <div className="daily-meta"><span><i/>{updated?'LAST FETCH '+updated.toLocaleString():'FETCHING FIRST UPDATE'}</span><span>NASA EONET · NASA POWER</span><span>REGION: <b>{region.name}</b></span></div>
  <div className="daily-cards">
   <article className="daily-card"><div className="daily-card-top"><span>LOCAL CLIMATE OBSERVATION</span><CalendarDays size={16}/></div>
    {observation?<><strong>{Number(observation.max).toFixed(1)}°C <small>daily max</small></strong><div className="daily-observations"><span>Min {Number(observation.min).toFixed(1)}°C</span><span>Precip. {Number(observation.rain).toFixed(1)} mm</span></div><small className="daily-source">NASA POWER · {observation.date.slice(0,4)}-{observation.date.slice(4,6)}-{observation.date.slice(6,8)} · latest available</small></>:<p className="empty-daily">Waiting for the latest available observation…</p>}
   </article>
   <article className="daily-card events-card"><div className="daily-card-top"><span>ACTIVE EARTH EVENTS · 7 DAYS</span><AlertTriangle size={16}/><b>{events.length}</b></div>
    {events.length?<div className="event-list">{events.slice(0,6).map(e=><div className="event-item" key={e.id}><i/><div><b>{e.title}</b><small>{(e.categories||[]).map(c=>c.title).join(' · ')}{e.geometry?.length?' · '+new Date(e.geometry.at(-1).date).toLocaleDateString():''}</small></div><a href={e.link||'https://eonet.gsfc.nasa.gov/'} target="_blank" rel="noreferrer" aria-label="Open NASA event source"><ExternalLink size={14}/></a></div>)}</div>:<p className="empty-daily">{loading?'Loading NASA event feed…':'No open events returned, or feed unavailable.'}</p>}
   </article>
  </div>
  {errors.length>0&&<div className="daily-error">{errors.join(' ')} <button onClick={refresh}>Retry</button></div>}
  <div className="daily-footnote">NASA EONET provides curated near-real-time event metadata. NASA POWER provides analysis-ready daily observations with a reporting delay; these are not same-day forecasts. <a href="https://eonet.gsfc.nasa.gov/docs/v3" target="_blank" rel="noreferrer">EONET documentation</a> · <a href="https://power.larc.nasa.gov/docs/services/api/temporal/daily/" target="_blank" rel="noreferrer">POWER documentation</a></div>
 </section>;
}
