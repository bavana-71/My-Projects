import {useEffect,useState} from 'react';
import {ImagePlus,Check,Trash2} from 'lucide-react';
import {settingsApi} from '../../api/settingsApi';
import Toast from '../../components/Toast';

export default function Settings(){
  const [current,setCurrent]=useState(null);
  const [preview,setPreview]=useState(null);
  const [file,setFile]=useState(null);
  const [saving,setSaving]=useState(false);
  const [msg,setMsg]=useState('');

  const load=()=>settingsApi.getLoginBackground().then(r=>setCurrent(r.data.data.value));

  useEffect(()=>{load();},[]);

  const pickFile=e=>{
    const f=e.target.files[0];
    if(!f)return;
    if(!String(f.type).startsWith('image/')){setMsg('Please choose an image file.');return;}
    setFile(f);
    const reader=new FileReader();
    reader.onload=()=>setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const save=async e=>{
    e.preventDefault();
    if(!file){setMsg('Choose an image first.');return;}
    setSaving(true);
    try{await settingsApi.setLoginBackground(file);setMsg('Login background updated.');setFile(null);setPreview(null);load();}
    catch(err){setMsg(err.response?.data?.message||'Unable to update background.');}
    finally{setSaving(false);}
  };

  const clear=async ()=>{
    try{await settingsApi.clearLoginBackground();setMsg('Login background removed.');setFile(null);setPreview(null);load();}
    catch(err){setMsg(err.response?.data?.message||'Unable to remove background.');}
  };

  return <section>
    <div className="page-head">
      <div>
        <div className="eyebrow">Administration</div>
        <h2>Login Page Settings</h2>
        <p>Set the background image shown on the login screen.</p>
      </div>
    </div>

    <div className="panel settings-panel">
      <form onSubmit={save} className="settings-form">
        <label className="settings-upload">
          <ImagePlus size={26}/>
          <input type="file" accept="image/*" onChange={pickFile}/>
          <strong>{file?file.name:'Choose a background image'}</strong>
          <span>JPG, PNG or GIF · up to 10 MB</span>
        </label>

        {(preview||current)&&<div className="settings-preview">
          <div className="settings-preview-head"><strong>Background preview</strong><span>{file?'New image':'Current image'}</span></div>
          <img src={preview||current} alt="Login background preview"/>
        </div>}

        <div className="settings-actions">
          <button type="submit" className="primary" disabled={saving||!file}>
            <Check size={15}/>{saving?'Saving…':'Save background'}
          </button>
          {current&&<button type="button" className="secondary" onClick={clear}>
            <Trash2 size={15}/> Remove background
          </button>}
        </div>
      </form>
    </div>

    <Toast message={msg} onClose={()=>setMsg('')}/>
  </section>;
}