import {api} from './client';
export const settingsApi={
  getLoginBackground:()=>api.get('/settings/login-background'),
  setLoginBackground:(file)=>{const fd=new FormData();fd.append('file',file);return api.post('/settings/login-background',fd)},
  clearLoginBackground:()=>api.delete('/settings/login-background')
};