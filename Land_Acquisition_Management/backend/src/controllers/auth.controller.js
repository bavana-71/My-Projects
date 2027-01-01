import {login,getSafeUser,register,forgotPassword,resetPassword} from '../services/auth.service.js';import {prisma} from '../config/prisma.js';import {env} from '../config/env.js';import {ok,fail} from '../utils/http.js';

export async function loginController(req,res){
  try{
    const {token,user}=await login(req.body.email,req.body.password);
    res.cookie('land_portal_token',token,{httpOnly:true,sameSite:'lax',secure:env.NODE_ENV==='production',maxAge:8*60*60*1000});
    return ok(res,{user})
  }catch(e){
    return fail(res,e.message,e.status||500)
  }
}

export async function registerController(req,res){
  try{
  const {user} = await register(req.body.name, req.body.email, req.body.password, req.body.role);
    return ok(res,{user})
  }catch(e){
    return fail(res,e.message,e.status||500)
  }
}

export async function forgotPasswordController(req,res){
  try{
    const {resetToken}=await forgotPassword(req.body.phone);
    return ok(res,{message:'Mobile number verified. You can now set a new password.',resetToken})
  }catch(e){
    return fail(res,e.message,e.status||500)
  }
}

export async function resetPasswordController(req,res){
  try{
    const {token}=req.params;
    await resetPassword(token,req.body.password);
    return ok(res,{message:'Password reset successfully'})
  }catch(e){
    return fail(res,e.message,e.status||500)
  }
}

export async function meController(req,res){return ok(res,{user:getSafeUser(req.user)})}

export async function demoAccountsController(req,res){
  const users=await prisma.user.findMany({
    select:{name:true,email:true,role:true,phone:true},
    orderBy:[{role:'asc'},{name:'asc'}]
  });
  return ok(res,users);
}

export function logoutController(req,res){res.clearCookie('land_portal_token');return ok(res,{message:'Logged out.'})}
