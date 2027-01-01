import {useEffect,useState} from 'react';
import {caseApi} from '../../api/caseApi';
import StatusBadge from '../../components/StatusBadge';
import {Eye,FileText,MapPin,IndianRupee,X,Image} from 'lucide-react';

export default function AllCases({title='Cases'}){
  const [items,setItems]=useState([]);
  const [reportCase,setReportCase]=useState(null);
  useEffect(()=>{caseApi.list().then(r=>setItems(r.data.data))},[]);

  return <section>
    <div className="page-head">
      <div>
        <div className="eyebrow">Case register</div>
        <h2>{title}</h2>
        <p>Database-backed cases available to your role. Click on reports count to view survey details.</p>
      </div>
    </div>
    <div className="table-wrap">
      {!items.length?
        <div className="empty"><h3>No cases found</h3><p>There are no records matching the current view.</p></div>
      :
        <table>
          <thead>
            <tr><th>Case</th><th>Project</th><th>Landowner</th><th>District</th><th>Status</th><th>Reports</th><th></th></tr>
          </thead>
          <tbody>
            {items.map(c=>{
              const n=c.surveys?c.surveys.length:0;
              return <tr key={c.id}>
                <td><strong>{c.caseNumber}</strong></td>
                <td>{c.project?.title}</td>
                <td>{c.landowner?.name}</td>
                <td>{c.district?.name}</td>
                <td><StatusBadge status={c.status}/></td>
                <td>{n>0?<button className="report-count-btn" onClick={()=>setReportCase(c)}>{n} report{n!==1?'s':''}</button>:<span className="report-count-zero">0</span>}</td>
                <td><button className="icon-btn" onClick={()=>setReportCase(c)} title="View case detail"><Eye size={17}/></button></td>
              </tr>;
            })}
          </tbody>
        </table>
      }
    </div>
    {reportCase&&<ReportModal reportCase={reportCase} onClose={()=>setReportCase(null)}/>}
  </section>;
}

function ReportModal({reportCase:c,onClose}){
  return <div className="modal-backdrop"><div className="modal wide">
    <div className="modal-head">
      <div><h3>{c.caseNumber} — Survey Details</h3><p>{c.project?.title} · <StatusBadge status={c.status}/></p></div>
      <button onClick={onClose}><X size={18}/></button>
    </div>
    <div className="case-summary">
      <div><b>Landowner</b><span>{c.landowner?.name}</span></div>
      <div><b>Survey Number</b><span>{c.parcel?c.parcel.surveyNumber:'Not surveyed yet'}</span></div>
      <div><b>Parcel Area</b><span>{c.parcel?`${c.parcel.area} ${c.parcel.unit}`:'—'}</span></div>
      <div><b>Property Value</b><span>{c.compensation?`₹${c.compensation.amount.toLocaleString()}`:'Not assessed'}</span></div>
    </div>
    <div className="survey-reports-section">
      <h4><FileText size={16}/> Survey Reports ({c.surveys?c.surveys.length:0})</h4>
      {c.surveys&&c.surveys.length>0?
        <div className="survey-reports-grid">{c.surveys.map((s,i)=><div key={s.id} className="survey-report-card">
          <div className="survey-report-header"><strong>Report #{i+1}</strong><StatusBadge status={s.status}/></div>
          <div className="survey-report-details">
            <div className="survey-report-row"><FileText size={14}/><span><b>Survey Number:</b> {c.parcel?c.parcel.surveyNumber:'N/A'}</span></div>
            <div className="survey-report-row"><IndianRupee size={14}/><span><b>Property Value:</b> {c.compensation?`₹${c.compensation.amount.toLocaleString()}`:'Not assessed'}</span></div>
            <div className="survey-report-row"><MapPin size={14}/><span><b>Measured Area:</b> {s.measuredArea} acres</span></div>
            <div className="survey-report-row"><span><b>Date:</b> {new Date(s.surveyDate).toLocaleDateString()}</span></div>
            <div className="survey-report-row"><span><b>Notes:</b> {s.notes}</span></div>
            {s.latitude&&s.longitude&&<div className="survey-report-map">
              <span><b>Location:</b> {s.latitude.toFixed(4)}, {s.longitude.toFixed(4)}</span>
              <div className="survey-report-map-placeholder"><Image size={24}/><span>Survey site</span></div>
            </div>}
          </div>
        </div>)}</div>
      :<p className="survey-reports-empty">This case has no survey reports yet.</p>}
    </div>
    {c.documents&&c.documents.length>0&&<div className="survey-reports-section">
      <h4><Image size={16}/> Attached Documents ({c.documents.length})</h4>
      <div className="survey-docs-grid">{c.documents.map(d=><div key={d.id} className="survey-doc-card">
        {d.mimeType&&d.mimeType.startsWith('image/')?<img src={d.fileUrl} alt={d.name} className="survey-doc-img"/>:<div className="survey-doc-placeholder"><FileText size={24}/></div>}
        <div className="survey-doc-info"><strong>{d.name}</strong><span>{d.type} · {(d.size/1024).toFixed(1)} KB</span></div>
      </div>)}</div>
    </div>}
  </div></div>;
}
