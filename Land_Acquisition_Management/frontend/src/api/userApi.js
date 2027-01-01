import {api} from './client';export const userApi={list:()=>api.get('/users'),setStatus:(id,isActive)=>api.patch(`/users/${id}/status`,{isActive})};
