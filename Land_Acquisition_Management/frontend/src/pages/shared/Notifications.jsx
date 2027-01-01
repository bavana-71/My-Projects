import {useEffect,useState} from 'react';
import {Bell,CheckCheck,FileText,AlertCircle} from 'lucide-react';
import {notificationApi} from '../../api/notificationApi';
import StatusBadge from '../../components/StatusBadge';

export default function Notifications(){
  const [proposals,setProposals]=useState([]);
  const [loaded,setLoaded]=useState(false);
  const [error,setError]=useState('');

  useEffect(()=>{
    notificationApi.ministryProposals()
      .then(r=>{setProposals(r.data.data||[]);setError('');})
      .catch(e=>setError(e.response?.data?.message||'Unable to load notifications.'))
      .finally(()=>setLoaded(true));
  },[]);

  const hasProposal=proposals.length>0;

  return <section>
    <div className="page-head">
      <div><div className="eyebrow">Inbox</div><h2>Notifications</h2><p>Notifications of proposals received from the Ministry.</p></div>
    </div>
    {error&&<div className="alert error">{error}</div>}
    {!loaded?<div className="empty"><Bell size={28}/><h3>Loading notifications…</h3></div>
    :hasProposal
      ?<div className="mail-list">{proposals.map(p=><article className="mail unread" key={p.id}>
          <div className="mail-icon"><FileText size={18}/></div>
          <div className="mail-body">
            <div className="mail-top"><strong>{p.proposalNumber} — {p.title}</strong><StatusBadge status={p.status}/></div>
            <div className="muted">From: Ministry {(p.createdBy?.name?`(${p.createdBy.name})`:'')}</div>
            <p>{p.description||'Proposal received from the Ministry.'}</p>
            <div className="mail-meta"><span>Project: {p.project?.title||'—'}</span> · <span>Area: {p.areaRequired} ac</span> · <span>Budget: ₹{Number(p.estimatedBudget).toLocaleString('en-IN')}</span></div>
          </div>
        </article>)}</div>
      :<div className="empty"><Bell size={28}/><h3>No notification</h3><p>You have no proposals from the Ministry at the moment.</p></div>}
  </section>;
}
