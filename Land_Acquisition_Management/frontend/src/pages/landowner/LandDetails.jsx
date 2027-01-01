import {useEffect,useState} from 'react';
import {MapPin,Download,FileText,IndianRupee,Home,LandPlot} from 'lucide-react';
import {caseApi} from '../../api/caseApi';
import StatusBadge from '../../components/StatusBadge';
import Toast from '../../components/Toast';
import '../../styles/documents.css';

function toCSV(rows){
  const esc=v=>`"${String(v??'').replace(/"/g,'""')}"`;
  const header=['Case Number','Survey Number','Area','Unit','Land Type','Address','Latitude','Longitude','District','Project'];
  const lines=rows.map(r=>[r.caseNumber,r.surveyNumber,r.area,r.unit,r.landType,r.address,r.latitude,r.longitude,r.district,r.project].map(esc).join(','));
  return [header.map(esc).join(','),...lines].join('\r\n');
}

export default function LandDetails(){
  const [cases,setCases]=useState([]);
  const [loaded,setLoaded]=useState(false);
  const [msg,setMsg]=useState('');

  useEffect(()=>{
    caseApi.list().then(r=>{setCases(r.data.data||[]);}).catch(()=>{}).finally(()=>setLoaded(true));
  },[]);

  const parcels=cases.filter(c=>c.parcel);
  const totalArea=parcels.reduce((sum,c)=>sum+(Number(c.parcel.area)||0),0);
  const unit=parcels[0]?.parcel?.unit||'acres';

  const download=()=>{
    const rows=parcels.map(c=>({
      caseNumber:c.caseNumber,
      surveyNumber:c.parcel.surveyNumber,
      area:c.parcel.area,
      unit:c.parcel.unit,
      landType:c.parcel.landType,
      address:c.parcel.address,
      latitude:c.parcel.latitude,
      longitude:c.parcel.longitude,
      district:c.district?.name,
      project:c.project?.title
    }));
    if(!rows.length){setMsg('No land parcels available to download.');return;}
    const csv=toCSV(rows);
    const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download=`land-holdings-${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setMsg('Land holdings downloaded.');
  };

  return <section>
    <div className="page-head">
      <div><div className="eyebrow">Landowner services</div><h2>Land Details</h2><p>Your land holdings and total area as recorded against your cases.</p></div>
      <button className="primary" onClick={download} disabled={!parcels.length}><Download size={16}/> Download land details</button>
    </div>

    <div className="metrics land-metrics">
      <div className="metric"><div className="metric-icon"><LandPlot size={22}/></div><div><div className="metric-value">{parcels.length}</div><div className="metric-label">Land Parcels</div></div></div>
      <div className="metric"><div className="metric-icon"><MapPin size={22}/></div><div><div className="metric-value">{totalArea.toLocaleString()} {unit}</div><div className="metric-label">Total Land Area</div></div></div>
      <div className="metric"><div className="metric-icon"><FileText size={22}/></div><div><div className="metric-value">{cases.length}</div><div className="metric-label">Acquisition Cases</div></div></div>
    </div>

    {!loaded?<div className="panel"><div className="empty"><MapPin size={28}/><h3>Loading land details…</h3></div></div>
    :!parcels.length?<div className="panel"><div className="empty"><Home size={28}/><h3>No land holdings recorded</h3><p>Your parcels will appear here once a survey has been completed against any of your cases.</p></div></div>
    :<div className="panel">
      <h3><MapPin size={16}/> Your land holdings</h3>
      <div className="table-wrap"><table>
        <thead><tr><th>Case</th><th>Survey No.</th><th>Area</th><th>Land Type</th><th>Address</th><th>District</th><th>Status</th></tr></thead>
        <tbody>{parcels.map(c=><tr key={c.id}>
          <td><strong>{c.caseNumber}</strong></td>
          <td>{c.parcel.surveyNumber}</td>
          <td>{c.parcel.area} {c.parcel.unit}</td>
          <td>{c.parcel.landType}</td>
          <td>{c.parcel.address||'—'}</td>
          <td>{c.district?.name||'—'}</td>
          <td><StatusBadge status={c.status}/></td>
        </tr>)}</tbody>
      </table></div>
    </div>}

    {parcels.length>0&&<div className="panel">
      <h3><IndianRupee size={16}/> Valuation summary</h3>
      <p className="land-summary-note">Total compensation offered across your surveyed parcels: <strong>₹{cases.reduce((s,c)=>s+(Number(c.compensation?.amount)||0),0).toLocaleString('en-IN')}</strong></p>
    </div>}

    {msg&&<Toast message={msg} onClose={()=>setMsg('')}/>}
  </section>;
}
