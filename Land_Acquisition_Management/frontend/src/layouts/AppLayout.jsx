import {NavLink,Outlet,useNavigate} from 'react-router-dom';import {useState,useEffect,useRef} from 'react';import {Bell,ChevronRight,ClipboardList,FileText,FolderKanban,LayoutDashboard,LogOut,Map,Scale,Users,Building2,MapPin,Home} from 'lucide-react';import {useAuth,rolePath} from '../contexts/AuthContext';import {caseApi} from '../api/caseApi';
const menus={MINISTRY:[['Dashboard','',LayoutDashboard],['My Proposals','proposals',FileText],['All Cases','cases',FolderKanban],['Notifications','notifications',Bell]],STATE:[['Dashboard','',LayoutDashboard],['Incoming Proposals','proposals',FileText],['Cases','cases',FolderKanban],['Projects','documents',FileText],['Notifications','notifications',Bell]],DISTRICT:[['Dashboard','',LayoutDashboard],['Assigned Cases','cases',FolderKanban],['Survey & Compensation','workflow',Map],['Projects','documents',FileText],['Notifications','notifications',Bell]],LANDOWNER:[['Dashboard','',LayoutDashboard],['My Case','cases',FolderKanban],['My Land','my-land',MapPin],['Compensation','compensation',Scale],['Land Details','land-details',MapPin],['Notifications','notifications',Bell]],LARR:[['Dashboard','',LayoutDashboard],['Pending Disputes','disputes',Scale],['Resolved Cases','cases',FolderKanban],['Rehabilitation','rehabilitation',Home],['Notifications','notifications',Bell]],ADMIN:[['Dashboard','',LayoutDashboard],['Projects','projects',Building2],['Cases','cases',FolderKanban],['Users','users',Users],['Documents','documents',FileText],['Activity','activity',ClipboardList]]};
const roleLabel={MINISTRY:'Central Officer',STATE:'State Department',DISTRICT:'District Officer',LANDOWNER:'Landowner',LARR:'LARR Authority',ADMIN:'Administrator'};
const pageTitle={MINISTRY:'Central Ministry',STATE:'State Department',DISTRICT:'District Office',LANDOWNER:'Landowner Services',LARR:'LARR Authority',ADMIN:'Administration'};
const deptLabel={MINISTRY:'Ministry of Rural Development',STATE:'State Revenue Department',DISTRICT:'District Land Acquisition Office',LANDOWNER:'Private Landowner',LARR:'Land Acquisition, Rehabilitation & Resettlement Authority',ADMIN:'System Administration'};
export default function AppLayout(){
  const {user,logout}=useAuth(),nav=useNavigate(),items=menus[user.role]||[];
  const [showAccount,setShowAccount]=useState(false);
  const [totalArea,setTotalArea]=useState(null);
  const [reportCount,setReportCount]=useState(null);
  const dropRef=useRef(null);

  useEffect(()=>{
    if(!showAccount)return;
    const handleClickOutside=e=>{if(dropRef.current&&!dropRef.current.contains(e.target))setShowAccount(false)};
    document.addEventListener('mousedown',handleClickOutside);
    return()=>document.removeEventListener('mousedown',handleClickOutside);
  },[showAccount]);

  useEffect(()=>{
    if(user.role==='LANDOWNER'){
      caseApi.list().then(r=>{
        const cases=r.data.data||[];
        let area=0;
        cases.forEach(c=>{if(c.parcel&&c.parcel.area)area+=c.parcel.area});
        setTotalArea(area);
        setReportCount(cases.reduce((sum,c)=>sum+(c.surveys?c.surveys.length:0),0));
      }).catch(()=>{});
    }
  },[user]);

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">LP</div><div><b>LAND PORTAL</b><small>Digital Land Acquisition</small></div></div>
      <nav>{items.map(([label,path,Icon])=><NavLink end={path===''} key={label} to={`${rolePath(user.role)}/${path}`}><Icon size={18}/><span>{label}</span><ChevronRight size={14}/></NavLink>)}</nav>
    </aside>
    <main className="main">
      <header className="topbar">
        <div className="topbar-title">
          <div className="crumb">Government Digital Services / Land Portal</div>
          <h1>{pageTitle[user.role]}</h1>
        </div>
        <div className="topbar-actions">
          <button className="topbar-icon-btn" onClick={()=>nav(`${rolePath(user.role)}/notifications`)}>
            <Bell size={18}/>
            <span className="online-dot"/>
          </button>
          <div className="account-wrapper" ref={dropRef}>
            <button className="topbar-account" onClick={()=>setShowAccount(!showAccount)}>
              <div className="topbar-avatar">{user.name.slice(0,1)}</div>
              <div className="topbar-account-info">
                <strong>{user.name}</strong>
                <span>{roleLabel[user.role]}</span>
              </div>
            </button>
            {showAccount&&<div className="account-dropdown">
              <div className="account-dropdown-head">
                <div className="account-dropdown-avatar">{user.name.slice(0,1)}</div>
                <div>
                  <div className="account-dropdown-name">{user.name}</div>
                  <div className="account-dropdown-role">{roleLabel[user.role]}</div>
                </div>
              </div>
              <div className="account-dropdown-divider"/>
              <div className="account-dropdown-detail">
                <span className="account-dropdown-label">Email</span>
                <span className="account-dropdown-value">{user.email}</span>
              </div>
              {user.phone&&<div className="account-dropdown-detail">
                <span className="account-dropdown-label">Phone</span>
                <span className="account-dropdown-value">{user.phone}</span>
              </div>}
              <div className="account-dropdown-detail">
                <span className="account-dropdown-label">Department</span>
                <span className="account-dropdown-value">{deptLabel[user.role]}</span>
              </div>
              {user.role==='LANDOWNER'&&totalArea!==null&&<div className="account-dropdown-detail highlight">
                <span className="account-dropdown-label"><MapPin size={14}/> Total Land Area</span>
                <span className="account-dropdown-value">{totalArea.toLocaleString()} acres</span>
              </div>}
              {user.role==='LANDOWNER'&&reportCount!==null&&<div className="account-dropdown-detail">
                <span className="account-dropdown-label"><ClipboardList size={14}/> Reports Filed</span>
                <span className="account-dropdown-value">{reportCount}</span>
              </div>}
              <div className="account-dropdown-divider"/>
              <button className="account-dropdown-logout" onClick={()=>{setShowAccount(false);logout()}}>
                <LogOut size={15}/> Sign out
              </button>
            </div>}
          </div>
        </div>
      </header>
      <div className="content"><Outlet/></div>
    </main>
  </div>
}
