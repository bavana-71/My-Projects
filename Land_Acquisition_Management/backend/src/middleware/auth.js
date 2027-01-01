import jwt from 'jsonwebtoken';
import {prisma} from '../config/prisma.js';
import {env} from '../config/env.js';
export async function authenticate(req,res,next){try{const token=req.cookies?.land_portal_token||req.headers.authorization?.replace('Bearer ','');if(!token)return res.status(401).json({success:false,message:'Authentication required.'});const payload=jwt.verify(token,env.JWT_SECRET);const user=await prisma.user.findUnique({where:{id:payload.userId}});if(!user||!user.isActive)return res.status(401).json({success:false,message:'Account is inactive or unavailable.'});req.user=user;next()}catch(e){return res.status(401).json({success:false,message:'Invalid or expired session.'})}}
export const requireRole=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({success:false,message:'You are not authorized for this action.'});
