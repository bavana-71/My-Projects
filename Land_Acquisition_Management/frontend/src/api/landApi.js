import {api} from './client';
export const landApi={
  regions:()=>api.get('/land/regions'),
  profile:()=>api.get('/land/profile'),
  saveProfile:d=>api.post('/land/profile',d)
};
