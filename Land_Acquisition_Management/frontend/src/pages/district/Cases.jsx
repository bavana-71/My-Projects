import {useEffect,useState} from 'react';
import {ClipboardCheck,MapPin,IndianRupee,FileText,Image} from 'lucide-react';
import {caseApi} from '../../api/caseApi';
import {useAuth} from '../../contexts/AuthContext';
import {workflowApi} from '../../api/workflowApi';
import CaseTable from '../../components/CaseTable';
import StatusBadge from '../../components/StatusBadge';
import Toast from '../../components/Toast';
import {MapContainer,TileLayer,Marker,Popup} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

export default function Cases(){
  const {user}=useAuth();
  const [items,setItems]=useState([]);
  const [selected,setSelected]=useState(null);
  const [survey,setSurvey]=useState({surveyNumber:'',measuredArea:'',latitude:'9.9252',longitude:'78.1198',surveyDate:new Date().toISOString().slice(0,10),notes:'',landType:'Agricultural'});
  const [offer,setOffer]=useState({amount:'',basis:'Fictional market-value assessment'});
  const [msg,setMsg]=useState('');

  const load=()=>caseApi.list().then(r=>setItems(r.data.data));
  useEffect(()=>{load();},[]);

  const saveSurvey=async e=>{
    e.preventDefault();
    try{await caseApi.survey(selected.id,survey);setMsg('Survey saved.');setSelected(null);load();}
    catch(e){setMsg(e.response?.data?.message||'Unable to save survey.');}
  };
  const saveOffer=async e=>{
    e.preventDefault();
    try{await workflowApi.offer(selected.id,offer);setMsg('Compensation offer saved and landowner notified.');setSelected(null);load();}
    catch(e){setMsg(e.response?.data?.message||'Unable to save offer.');}
  };
  const advance=async action=>{
    try{
      if(action==='payment')await workflowApi.completePayment(selected.id);
      if(action==='rr')await workflowApi.completeRR(selected.id);
      if(action==='possession')await workflowApi.completePossession(selected.id);
      setMsg('Workflow step completed.');setSelected(null);load();
    }catch(e){setMsg(e.response?.data?.message||'Workflow step failed.');}
  };

  return <section>
    <div className="page-head">
      <div>
        <div className="eyebrow">District workflow</div>
        <h2>Assigned Cases</h2>
        <p>Survey parcels, prepare compensation and advance post-acceptance processing.</p>
      </div>
    </div>
    <CaseTable cases={items} onView={setSelected}/>
    {selected&&<div className="modal-backdrop"><div className="modal wide">
      <div className="modal-head">
        <div><h3>{selected.caseNumber}</h3><p>{selected.project?.title} · <StatusBadge status={selected.status}/></p></div>
        <button onClick={()=>setSelected(null)}>×</button>
      </div>

      <div className="case-summary">
        <div><b>Landowner</b><span>{selected.landowner?.name}</span></div>
        <div><b>Parcel</b><span>{selected.parcel?.surveyNumber||'Pending survey'}</span></div>
        <div><b>District</b><span>{selected.district?.name}</span></div>
        <div><b>Compensation</b><span>{selected.compensation?`₹${Number(selected.compensation.amount).toLocaleString('en-IN')}`:'Not offered'}</span></div>
      </div>

      {selected.parcel&&<div className="map-wrap">
        <MapContainer center={[selected.parcel.latitude,selected.parcel.longitude]} zoom={13} scrollWheelZoom={false}>
          <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
          <Marker position={[selected.parcel.latitude,selected.parcel.longitude]}><Popup>{selected.caseNumber}<br/>{selected.parcel.surveyNumber}</Popup></Marker>
        </MapContainer>
      </div>}

      <div className="survey-reports-section">
        <h4><FileText size={16}/> Survey Details ({selected.surveys?selected.surveys.length:0})</h4>
        {selected.surveys&&selected.surveys.length>0?
          <div className="survey-reports-grid">{selected.surveys.map((s,i)=><div key={s.id} className="survey-report-card">
            <div className="survey-report-header"><strong>Report #{i+1}</strong><StatusBadge status={s.status}/></div>
            <div className="survey-report-details">
              <div className="survey-report-row"><FileText size={14}/><span><b>Survey Number:</b> {selected.parcel?.surveyNumber||'N/A'}</span></div>
              <div className="survey-report-row"><MapPin size={14}/><span><b>Measured Area:</b> {s.measuredArea} acres</span></div>
              <div className="survey-report-row"><span><b>Date:</b> {new Date(s.surveyDate).toLocaleDateString()}</span></div>
              <div className="survey-report-row"><span><b>Notes:</b> {s.notes}</span></div>
              {s.latitude&&s.longitude&&<div className="survey-report-row"><MapPin size={14}/><span><b>Location:</b> {s.latitude.toFixed(4)}, {s.longitude.toFixed(4)}</span></div>}
            </div>
          </div>)}</div>
        :<p className="survey-reports-empty">This case has no survey reports yet.</p>}
      </div>

      {selected.documents&&selected.documents.length>0&&<div className="survey-reports-section">
        <h4><Image size={16}/> Survey Pictures & Documents ({selected.documents.length})</h4>
        <div className="survey-docs-grid">{selected.documents.map(d=><div key={d.id} className="survey-doc-card">
          {d.mimeType&&d.mimeType.startsWith('image/')?<img src={d.fileUrl} alt={d.name} className="survey-doc-img"/>:<div className="survey-doc-placeholder"><FileText size={24}/></div>}
          <div className="survey-doc-info"><strong>{d.name}</strong><span>{d.type} · {(d.size/1024).toFixed(1)} KB</span></div>
        </div>)}</div>
      </div>}

      <div className="workflow-actions">
        {selected.status==='RECEIVED'&&<button className="primary" onClick={async()=>{try{await caseApi.assign(selected.id,{officerId:user.id});setMsg('Case assigned to you.');setSelected(null);load();}catch(e){setMsg(e.response?.data?.message||'Unable to assign case.');}}}>Assign Case to Me</button>}
        {['ASSIGNED','SURVEY_PENDING'].includes(selected.status)&&<form onSubmit={saveSurvey} className="inline-form">
          <h4><MapPin size={17}/> Record survey</h4>
          <input placeholder="Survey number" value={survey.surveyNumber} onChange={e=>setSurvey({...survey,surveyNumber:e.target.value})} required/>
          <input type="number" step="0.01" placeholder="Parcel area" value={survey.measuredArea} onChange={e=>setSurvey({...survey,measuredArea:e.target.value})} required/>
          <input type="number" step="any" placeholder="Latitude" value={survey.latitude} onChange={e=>setSurvey({...survey,latitude:e.target.value})} required/>
          <input type="number" step="any" placeholder="Longitude" value={survey.longitude} onChange={e=>setSurvey({...survey,longitude:e.target.value})} required/>
          <textarea placeholder="Survey notes" value={survey.notes} onChange={e=>setSurvey({...survey,notes:e.target.value})} required/>
          <button className="primary"><ClipboardCheck size={15}/> Save survey</button>
        </form>}
        {['SURVEY_COMPLETED','COMPENSATION_PENDING','LARR_RESOLVED'].includes(selected.status)&&<form onSubmit={saveOffer} className="inline-form">
          <h4><IndianRupee size={17}/> Prepare compensation</h4>
          <input type="number" min="1" placeholder="Amount (₹)" value={offer.amount} onChange={e=>setOffer({...offer,amount:e.target.value})} required/>
          <input placeholder="Basis" value={offer.basis} onChange={e=>setOffer({...offer,basis:e.target.value})} required/>
          <button className="primary">Issue offer</button>
        </form>}
        {['ACCEPTED','LARR_RESOLVED'].includes(selected.status)&&<button className="primary" onClick={()=>advance('payment')}>Complete payment</button>}
        {selected.status==='PAYMENT_COMPLETED'&&<button className="primary" onClick={()=>advance('rr')}>Complete R&R</button>}
        {selected.status==='RR_COMPLETED'&&<button className="primary" onClick={()=>advance('possession')}>Complete possession</button>}
      </div>
    </div></div>}
    <Toast message={msg} onClose={()=>setMsg('')}/>
  </section>;
}