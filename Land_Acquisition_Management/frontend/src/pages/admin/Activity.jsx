import {useEffect,useState} from 'react';
import {Activity as ActivityIcon, Building2, CheckCircle2, ClipboardList, FileText, GitBranch, UserRound} from 'lucide-react';
import {api} from '../../api/client';

const actionMeta = {
  PROPOSAL_CREATED: {label:'Proposal created', icon:FileText},
  CASE_ASSIGNED: {label:'Case assigned', icon:ClipboardList},
  WORKFLOW_NOTE: {label:'Workflow note', icon:GitBranch},
  SURVEY_COMPLETED: {label:'Survey completed', icon:CheckCircle2},
  COMPENSATION_OFFERED: {label:'Compensation offered', icon:Building2},
};

const roleLabel = {MINISTRY:'Central Officer',STATE:'State Department',DISTRICT:'District Officer',LANDOWNER:'Landowner',LARR:'LARR Authority',ADMIN:'Administrator'};

export default function Activity(){
  const [items,setItems]=useState([]);
  useEffect(()=>{api.get('/activity').then(r=>setItems(r.data.data||[])).catch(()=>{})},[]);

  return <section>
    <div className="page-head"><div><div className="eyebrow">Audit trail</div><h2>Activity</h2><p>Persisted workflow history across the system.</p></div><div className="secure-pill"><ActivityIcon size={15}/> {items.length} entr{items.length===1?'y':'ies'}</div></div>
    <div className="panel">
      {!items.length?
        <div className="empty"><ActivityIcon size={28}/><h3>No activity recorded</h3></div>
      :
        <div className="activity-list">
          {items.map(a=>{
            const meta=actionMeta[a.action]||{label:a.action||a.description,icon:ClipboardList};
            const Icon=meta.icon;
            const ref=a.case?.caseNumber?`Case ${a.case.caseNumber}`:a.proposal?.proposalNumber?`Proposal ${a.proposal.proposalNumber}`:'System';
            return <div className="activity-row" key={a.id}>
              <div className="activity-icon"><Icon size={16}/></div>
              <div className="activity-body">
                <strong>{a.description||meta.label}</strong>
                <span>{a.user?.name}{a.user?.role?` · ${roleLabel[a.user.role]||a.user.role}`:''} · {ref} · {new Date(a.createdAt).toLocaleString()}</span>
              </div>
            </div>;
          })}
        </div>
      }
    </div>
  </section>;
}