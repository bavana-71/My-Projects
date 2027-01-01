import {useEffect,useState} from 'react';
import {FileText,Send,X} from 'lucide-react';
import {statesApi,projectsApi} from '../../api/dashboardApi';
import {proposalApi} from '../../api/proposalApi';
import {api} from '../../api/client';
import {useAuth} from '../../contexts/AuthContext';
import '../../styles/documents.css';

const emptyPass={projectId:'',stateId:'',districtId:'',areaRequired:'',agency:''};
const inr=n=>Number(n||0).toLocaleString('en-IN');

export default function Documents(){
  const {user}=useAuth();
  const [pwForm,setPwForm]=useState(emptyPass);
  const [pwMsg,setPwMsg]=useState('');
  const [pwBusy,setPwBusy]=useState(false);
  const [projects,setProjects]=useState([]);
  const [states,setStates]=useState([]);
  const [detail,setDetail]=useState(null);
  const [loadingDetail,setLoadingDetail]=useState(false);
  const [detailErr,setDetailErr]=useState('');
  const canPass=user&&['MINISTRY','ADMIN'].includes(user.role);
  useEffect(()=>{loadProjects()},[]);
  useEffect(()=>{
    if(!canPass)return;
    statesApi().then(r=>setStates(r.data.data)).catch(()=>setStates([]));
  },[canPass]);
  const loadProjects=()=>projectsApi().then(r=>setProjects(r.data.data)).catch(()=>setProjects([]));
  const openDetail=async p=>{
    setDetailErr('');setLoadingDetail(true);setDetail(null);
    try{const r=await api.get(`/projects/${p.id}`);setDetail(r.data.data);}
    catch(e){setDetailErr('Unable to load project details.');}
    finally{setLoadingDetail(false)}
  };
  const selectedProject=pwForm.projectId?projects.find(p=>p.id===pwForm.projectId):null;
  const selectedState=pwForm.stateId?states.find(s=>s.id===pwForm.stateId):null;
  const pass=async e=>{
    e.preventDefault();
    setPwBusy(true);setPwMsg('');
    try{
      await proposalApi.passToState(pwForm);
      setPwMsg('Project details passed to the State Department.');
      setPwForm(emptyPass);
    }catch(e){setPwMsg(e.response?.data?.message||'Unable to pass the project to state.');}
    finally{setPwBusy(false)}
  };
  return <section>
    <div className="page-head"><div><div className="eyebrow">Project registry</div><h2>Projects</h2><p>Review projects and hand project details over to the State Department.</p></div></div>
    {canPass&&<div className="panel pass-project-panel">
      <h3>Pass project details to State</h3>
      <p className="muted">Forward the project to the implementing state — the amount of area required, the handling agency and the target state are shared with the State Department.</p>
      <form className="stack-form pass-form" onSubmit={pass}>
        <div className="pass-grid">
          <label>Project<select value={pwForm.projectId} onChange={e=>setPwForm({...pwForm,projectId:e.target.value})} required>
            <option value=""></option>
            {projects.map(p=><option value={p.id} key={p.id}>{p.title}</option>)}
          </select></label>
          <label>Implementing state<select value={pwForm.stateId} onChange={e=>setPwForm({...pwForm,stateId:e.target.value,districtId:''})} required>
            <option value=""></option>
            {states.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}
          </select></label>
          {selectedState&&selectedState.districts&&<label>District<select value={pwForm.districtId} onChange={e=>setPwForm({...pwForm,districtId:e.target.value})} required>
            <option value=""></option>
            {selectedState.districts.map(d=><option value={d.id} key={d.id}>{d.name}</option>)}
          </select></label>}
          <label>Amount of area required (acres)<input type="number" min="0" step="0.01" placeholder="e.g. 250" value={pwForm.areaRequired} onChange={e=>setPwForm({...pwForm,areaRequired:e.target.value})} required/></label>
          <label>Handling agency<input placeholder="e.g. NHIDCL" value={pwForm.agency} onChange={e=>setPwForm({...pwForm,agency:e.target.value})} required/></label>
        </div>
        {selectedProject&&<div className="pass-summary">
          <div><b>Project:</b> {selectedProject.title}</div>
          <div><b>Project area:</b> {selectedProject.areaRequired} acres</div>
          <div><b>Budget:</b> ₹{inr(selectedProject.estimatedBudget)}</div>
          {selectedState&&<div><b>Handed to:</b> {selectedState.name}</div>}
        </div>}
        {pwBusy&&<div className="muted">Passing…</div>}
        <button className="primary" type="submit" disabled={pwBusy}><Send size={16}/> {pwBusy?'Passing…':'Pass project to State'}</button>
        {pwMsg&&<div className="muted">{pwMsg}</div>}
      </form>
    </div>}
    <div className="panel">{!projects.length?<div className="empty"><FileText size={28}/><h3>No projects available</h3></div>:<div className="doc-list">{projects.map(p=><div className="document-row clickable" key={p.id} onClick={()=>openDetail(p)}><FileText size={18}/><div className="document-info"><strong>{p.title}</strong><span>{p.projectCode} · {p.state?.name} · {p.district?.name} · Area {p.areaRequired} acres</span></div>
      <div className="document-actions"><span className="muted">₹{inr(p.estimatedBudget)}</span></div>
    </div>)}</div>}</div>
    {loadingDetail&&<div className="modal-backdrop"><div className="modal"><div className="modal-head"><div><h3>Loading details…</h3></div></div></div></div>}
    {detailErr&&<div className="alert error">{detailErr}</div>}
    {detail&&<ProjectDetailModal p={detail} onClose={()=>setDetail(null)}/>}
  </section>;
}

function ProjectDetailModal({p,onClose}){
  const cases=p.cases||[];
  const totalComp=cases.reduce((s,c)=>s+(c.compensation?.amount||0),0);
  const totalPaid=cases.reduce((s,c)=>s+(c.payment?.amount||0),0);
  return <div className="modal-backdrop"><div className="modal wide">
    <div className="modal-head"><div><h3>{p.title}</h3><p>{p.projectCode} · {p.state?.name} · {p.district?.name} · {p.projectType}</p></div><button onClick={onClose}><X size={18}/></button></div>
    <div className="case-summary">
      <div><b>District</b><span>{p.district?.name}</span></div>
      <div><b>Area required</b><span>{p.areaRequired} acres</span></div>
      <div><b>Budget</b><span>₹{inr(p.estimatedBudget)}</span></div>
      <div><b>Acquired parcels</b><span>{cases.length}</span></div>
      <div><b>Total compensation</b><span>₹{inr(totalComp)}</span></div>
      <div><b>Total paid</b><span>₹{inr(totalPaid)}</span></div>
    </div>
    <div className="survey-reports-section">
      <h4><FileText size={16}/> Land acquired & compensation ({cases.length})</h4>
      {cases.length?
        <div className="table-wrap"><table><thead><tr><th>Landowner</th><th>Case</th><th>Area acquired</th><th>Compensation</th><th>Payment</th></tr></thead><tbody>
          {cases.map(c=><tr key={c.id}><td><strong>{c.landowner?.name}</strong><br/><span className="muted">{c.landowner?.email}</span></td><td>{c.caseNumber}</td><td>{c.parcel?`${c.parcel.area} ${c.parcel.unit}`:'Not surveyed'}</td><td>{c.compensation?`₹${inr(c.compensation.amount)}`:<span className="muted">Not assessed</span>}</td><td>{c.payment?`₹${inr(c.payment.amount)}`:<span className="muted">Pending</span>}</td></tr>)}
        </tbody></table></div>
      :<p className="survey-reports-empty">No land acquired under this project yet.</p>}
    </div>
  </div></div>;
}