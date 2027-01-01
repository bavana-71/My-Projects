import {useState} from 'react';
import {Search,MapPin,LandPlot,Ruler,User} from 'lucide-react';
import {MapContainer,TileLayer,Marker,Popup} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import {api} from '../../api/client';
import Toast from '../../components/Toast';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',iconUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',shadowUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'});
export default function MyLand(){
  const [q,setQ]=useState(''),[land,setLand]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
  const search=async e=>{e.preventDefault();if(!q.trim())return;setBusy(true);setErr('');setLand(null);try{const r=await api.get('/land/search',{params:{surveyNumber:q.trim()}});setLand(r.data.data);}catch(e){setErr(e.response?.data?.message||'Unable to find land for that survey number.')}finally{setBusy(false)}};
  return <section>
    <div className="page-head"><div><div className="eyebrow">Landowner services</div><h2>My Land</h2><p>Enter your survey number to view the land, its owner and the recorded extent.</p></div></div>
    <div className="panel">
      <h3><MapPin size={16}/> Look up your land</h3>
      <form className="search-form" onSubmit={search}>
        <input className="search-input" type="text" placeholder="Enter survey number, e.g. SV-5002" value={q} onChange={e=>setQ(e.target.value)}/>
        <button className="primary" type="submit" disabled={busy||!q.trim()}><Search size={16}/> {busy?'Searching…':'Find land'}</button>
      </form>
      {err&&<Toast message={err} onClose={()=>setErr('')}/>}
    </div>
    {land&&<div className="myland-result">
      <div className="metrics land-metrics">
        <div className="metric"><div className="metric-icon"><LandPlot size={22}/></div><div><div className="metric-value">{land.area} {land.unit}</div><div className="metric-label">Total Land Area</div></div></div>
        <div className="metric"><div className="metric-icon"><User size={22}/></div><div><div className="metric-value">{land.case.landowner.name}</div><div className="metric-label">Land Owner</div></div></div>
        <div className="metric"><div className="metric-icon"><Ruler size={22}/></div><div><div className="metric-value">{land.surveyNumber}</div><div className="metric-label">Survey Number</div></div></div>
      </div>
      <div className="panel">
        <h3><MapPin size={16}/> Plot location</h3>
        <div className="map-wrap"><MapContainer center={[land.latitude,land.longitude]} zoom={14} scrollWheelZoom={false}><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><Marker position={[land.latitude,land.longitude]}><Popup>{land.surveyNumber}<br/>{land.area} {land.unit} · {land.landType}</Popup></Marker></MapContainer></div>
        <div className="case-summary">
          <div><b>Survey number</b><span>{land.surveyNumber}</span></div>
          <div><b>Land type</b><span>{land.landType}</span></div>
          <div><b>Area</b><span>{land.area} {land.unit}</span></div>
          <div><b>Address</b><span>{land.address}</span></div>
          <div><b>Owner</b><span>{land.case.landowner.name} · {land.case.landowner.email}</span></div>
          <div><b>Location</b><span>{land.case.district?.name}, {land.case.district?.state?.name}</span></div>
          <div><b>Project</b><span>{land.case.project?.title}</span></div>
        </div>
      </div>
    </div>}
  </section>;
}