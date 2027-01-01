import {useEffect,useState} from 'react';
import {Activity,AlertCircle,BarChart3,CheckCircle2,ClipboardList,FileText,RefreshCw,TrendingUp} from 'lucide-react';
import {dashboardApi} from '../../api/dashboardApi';
import MetricCard from '../../components/MetricCard';
import '../../styles/dashboard.css';
import {Cell,Legend,Pie,PieChart,ResponsiveContainer,Tooltip} from 'recharts';

const chartLabel=status=>String(status).replaceAll('_',' ').toLowerCase().replace(/\b\w/g,letter=>letter.toUpperCase());
const chartData=items=>items.map(item=>({name:chartLabel(item.status),count:item._count._all}));

const chartColors=['#176b87','#d36b35','#3c8d65','#8a5a9e','#d3a62f','#2f6db0','#b94e48','#6c7a89'];

function StatusTooltip({active,payload}){
  if(!active||!payload?.length)return null;
  return <div className="chart-tooltip"><strong>{payload[0].name}</strong><span>{payload[0].value} {payload[0].value===1?'record':'records'}</span></div>;
}

function StatusChart({title,description,icon:Icon,data}){
  const total=data.reduce((sum,item)=>sum+item.count,0);
  return <div className="panel chart-panel">
    <div className="panel-head"><div><h3>{title}</h3><p>{description}</p></div><Icon size={20}/></div>
    {data.length?<div className="donut-layout"><div className="donut-wrap"><ResponsiveContainer width="100%" height={220}><PieChart><Pie data={data} dataKey="count" nameKey="name" innerRadius="55%" outerRadius="78%" paddingAngle={2} stroke="#fff" strokeWidth={2}>{data.map((item,index)=><Cell key={item.name} fill={chartColors[index%chartColors.length]}/>)}</Pie><Tooltip content={<StatusTooltip/>}/></PieChart></ResponsiveContainer><div className="donut-total"><strong>{total}</strong><span>Total</span></div></div><ul className="chart-legend">{data.map((item,index)=><li key={item.name}><span className="legend-dot" style={{backgroundColor:chartColors[index%chartColors.length]}}/><span>{item.name}</span><strong>{item.count}</strong></li>)}</ul></div>:<div className="chart-empty">No workflow records yet</div>}
  </div>;
}

export default function RoleHome({role}){
  const [d,setD]=useState(null);
  const [error,setError]=useState('');
  const [updatedAt,setUpdatedAt]=useState(null);

  useEffect(()=>{
    let active=true;
    const load=async()=>{
      try{
        const response=await dashboardApi(role);
        if(active){setD(response.data.data);setError('');setUpdatedAt(new Date());}
      }catch(e){if(active)setError(e.response?.data?.message||'Unable to load dashboard.');}
    };
    load();
    const refreshId=window.setInterval(load,10000);
    return()=>{active=false;window.clearInterval(refreshId)};
  },[role]);

  if(error&&!d)return <div className="alert error">{error}</div>;
  if(!d)return <div className="page-loading">Loading dashboard…</div>;

  const cases=chartData(d.caseStatus||[]);
  const proposals=chartData(d.proposalStatus||[]);
  return <section>
    <div className="page-head"><div><div className="eyebrow">Operational overview</div><h2>Dashboard</h2><p>Live statistics from the Land Portal database.</p></div><div className="secure-pill"><CheckCircle2 size={15}/> Connected to API</div></div>
    <div className="metrics"><MetricCard icon={ClipboardList} label="Cases" value={d.stats.cases}/><MetricCard icon={FileText} label="Proposals" value={d.stats.proposals}/><MetricCard icon={AlertCircle} label="Unread notifications" value={d.stats.unreadNotifications}/><MetricCard icon={Activity} label="Documents" value={d.stats.documents}/></div>
    <div className="dashboard-update"><span><RefreshCw size={14}/> Updates automatically every 10 seconds</span>{updatedAt&&<span>Last updated {updatedAt.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'})}</span>}</div>
    {error&&<div className="alert error">{error} Showing the last successful update.</div>}
    <div className="grid-2 dashboard-charts"><StatusChart title="Cases by stage" description="Current workflow distribution" icon={BarChart3} data={cases}/><StatusChart title="Proposals by status" description="Live proposal pipeline" icon={TrendingUp} data={proposals}/></div>
  </section>;
}
