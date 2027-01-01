import {useEffect,useState} from 'react';
import {Home,MapPin,IndianRupee,Eye,X,CheckCircle2} from 'lucide-react';
import {api} from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function Rehabilitation(){
  const [items,setItems]=useState([]);
  const [selected,setSelected]=useState(null);

  useEffect(()=>{api.get('/rehabilitation').then(r=>setItems(r.data.data)).catch(()=>{});},[]);

  return <section>
    <div className="page-head">
      <div>
        <div className="eyebrow">LARR Authority</div>
        <h2>Rehabilitated Families</h2>
        <p>People who have completely rehabilitated and resettled at their new location.</p>
      </div>
    </div>

    <div className="table-wrap">
      {!items.length?
        <div className="empty"><h3>No rehabilitated families yet</h3><p>Families appear here once rehabilitation and resettlement is fully completed.</p></div>
      :
        <table>
          <thead>
            <tr><th>Landowner</th><th>Case</th><th>Project</th><th>New Location</th><th>Compensation</th><th>R&amp;R Completed</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {items.map(c=>(
              <tr key={c.id}>
                <td><strong>{c.landowner?.name}</strong></td>
                <td>{c.caseNumber}</td>
                <td>{c.project?.title}</td>
                <td>{c.parcel?.address||c.parcel?.surveyNumber||'—'}</td>
                <td>{c.compensation?`₹${c.compensation.amount.toLocaleString('en-IN')}`:'—'}</td>
                <td>{c.rr?.completedAt?new Date(c.rr.completedAt).toLocaleDateString():'—'}</td>
                <td><StatusBadge status={c.status}/></td>
                <td><button className="icon-btn" onClick={()=>setSelected(c)} title="View details"><Eye size={17}/></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    </div>

    {selected&&<RrModal c={selected} onClose={()=>setSelected(null)}/>}
  </section>;
}

function RrModal({c,onClose}){
  return <div className="modal-backdrop"><div className="modal wide">
    <div className="modal-head">
      <div><h3>{c.caseNumber} — Rehabilitation Details</h3><p>{c.project?.title} · <StatusBadge status={c.status}/></p></div>
      <button onClick={onClose}><X size={18}/></button>
    </div>

    <div className="case-summary">
      <div><b>Landowner</b><span>{c.landowner?.name}</span></div>
      <div><b>New Location</b><span>{c.parcel?.address||c.parcel?.surveyNumber||'—'}</span></div>
      <div><b>Compensation</b><span>{c.compensation?`₹${c.compensation.amount.toLocaleString('en-IN')}`:'—'}</span></div>
      <div><b>District</b><span>{c.district?.name}</span></div>
    </div>

    <div className="survey-reports-section">
      <h4><Home size={16}/> Rehabilitation & Resettlement</h4>
      <div className="survey-report-card">
        <div className="survey-report-header"><strong>R&amp;R Record</strong><StatusBadge status={c.rr?.status||'PENDING'}/></div>
        <div className="survey-report-details">
          <div className="survey-report-row"><CheckCircle2 size={14}/><span><b>Status:</b> Fully rehabilitated in the new location</span></div>
          <div className="survey-report-row"><MapPin size={14}/><span><b>New Location:</b> {c.parcel?.address||'Not recorded'}</span></div>
          <div className="survey-report-row"><span><b>Details:</b> {c.rr?.details||'—'}</span></div>
          <div className="survey-report-row"><span><b>Completed On:</b> {c.rr?.completedAt?new Date(c.rr.completedAt).toLocaleDateString():'—'}</span></div>
        </div>
      </div>
    </div>

    {c.payment&&<div className="survey-reports-section">
      <h4><IndianRupee size={16}/> Payment</h4>
      <div className="survey-report-card">
        <div className="survey-report-header"><strong>Compensation Payment</strong><StatusBadge status={c.payment.status}/></div>
        <div className="survey-report-details">
          <div className="survey-report-row"><IndianRupee size={14}/><span><b>Amount:</b> ₹{c.payment.amount.toLocaleString('en-IN')}</span></div>
          <div className="survey-report-row"><span><b>Reference:</b> {c.payment.paymentReference}</span></div>
          <div className="survey-report-row"><span><b>Paid On:</b> {c.payment.paidAt?new Date(c.payment.paidAt).toLocaleDateString():'—'}</span></div>
        </div>
      </div>
    </div>}
  </div></div>;
}