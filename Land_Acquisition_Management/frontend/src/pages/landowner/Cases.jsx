import {useEffect,useState} from 'react';
import {caseApi} from '../../api/caseApi';
import {workflowApi} from '../../api/workflowApi';
import CaseTable from '../../components/CaseTable';
import Timeline from '../../components/Timeline';
import StatusBadge from '../../components/StatusBadge';
import Toast from '../../components/Toast';

export default function Cases(){
  const [items,setItems]=useState([]);
  const [selected,setSelected]=useState(null);
  const [timeline,setTimeline]=useState([]);
  const [msg,setMsg]=useState('');

  const load=()=>caseApi.list().then(r=>setItems(r.data.data));
  useEffect(()=>{load();},[]);

  const view=async c=>{
    const [cr,tr]=await Promise.all([caseApi.get(c.id),caseApi.timeline(c.id)]);
    setSelected(cr.data.data);
    setTimeline(tr.data.data);
  };

  const accept=async()=>{
    if(!confirm('Accept this compensation offer?'))return;
    try{
      await workflowApi.accept(selected.id);
      setMsg('Compensation accepted.');
      await view(selected);
      load();
    }catch(e){setMsg(e.response?.data?.message||'Unable to accept offer.');}
  };

  const object=async()=>{
    const reason=prompt('Reason for objection:','Compensation amount disputed');
    if(!reason)return;
    try{
      await workflowApi.objection(selected.id,{reason,description:'Landowner requests LARR review of the compensation offer.'});
      setMsg('Objection raised and LARR notified.');
      await view(selected);
      load();
    }catch(e){setMsg(e.response?.data?.message||'Unable to raise objection.');}
  };

  return <section>
    <div className="page-head">
      <div>
        <div className="eyebrow">Landowner services</div>
        <h2>My Case</h2>
        <p>View your acquisition case, compensation offer, documents and timeline.</p>
      </div>
    </div>

    <CaseTable cases={items} onView={view} empty="No cases found"/>

    {selected&&<div className="modal-backdrop"><div className="modal wide">
      <div className="modal-head">
        <div>
          <h3>{selected.caseNumber}</h3>
          <p>{selected.project?.title} · <StatusBadge status={selected.status}/></p>
        </div>
        <button onClick={()=>setSelected(null)}>×</button>
      </div>

      <div className="case-summary">
        <div><b>Project</b><span>{selected.project?.title}</span></div>
        <div><b>Parcel</b><span>{selected.parcel?.surveyNumber||'Pending'}</span></div>
        <div><b>Survey</b><span>{selected.survey?.[0]?new Date(selected.survey[0].surveyDate).toLocaleDateString():'Pending'}</span></div>
        <div><b>Offer</b><span>{selected.compensation?`₹${Number(selected.compensation.amount).toLocaleString('en-IN')}`:'Not available'}</span></div>
      </div>

      {selected.compensation&&selected.status==='LANDOWNER_DECISION_PENDING'&&<div className="decision-box">
        <div>
          <strong>Compensation offer</strong>
          <p>{selected.compensation.basis}</p>
          <b>₹{Number(selected.compensation.amount).toLocaleString('en-IN')}</b>
        </div>
        <div className="action-row">
          <button className="primary" onClick={accept}>Accept Offer</button>
          <button className="secondary" onClick={object}>Raise Objection</button>
        </div>
      </div>}

      <h4 className="section-title">Case timeline</h4>
      <Timeline items={timeline}/>
    </div></div>}

    <Toast message={msg} onClose={()=>setMsg('')}/>
  </section>;
}
