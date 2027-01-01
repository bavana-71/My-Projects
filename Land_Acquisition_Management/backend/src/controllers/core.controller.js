import {prisma} from '../config/prisma.js';import {ok,fail} from '../utils/http.js';import {logActivity,notify} from '../services/activity.service.js';import * as wf from '../services/workflow.service.js';
const includeCase={project:true,proposal:true,landowner:{select:{id:true,name:true,email:true}},district:true,assignedOfficer:{select:{id:true,name:true,email:true}},parcel:true,surveys:true,compensation:true,objections:{include:{resolution:true}},payment:true,rr:true,possession:true,documents:true};
function caseWhere(user){if(user.role==='ADMIN'||user.role==='MINISTRY')return {};if(user.role==='LANDOWNER')return {landownerId:user.id};if(user.role==='DISTRICT')return {districtId:user.districtId};if(user.role==='STATE')return {project:{stateId:user.stateId}};if(user.role==='LARR')return {objections:{some:{status:{in:['PENDING','UNDER_REVIEW']}}}};return {id:'__none__'};}
export async function listUsers(req,res){return ok(res,await prisma.user.findMany({select:{id:true,name:true,email:true,role:true,phone:true,isActive:true,stateId:true,districtId:true,createdAt:true},orderBy:{name:'asc'}}))}
export async function userStatus(req,res){const u=await prisma.user.update({where:{id:req.params.id},data:{isActive:req.body.isActive}});return ok(res,u)}
export async function listStates(req,res){return ok(res,await prisma.state.findMany({include:{districts:true},orderBy:{name:'asc'}}))}
export async function listProjects(req,res){const where=req.user.role==='STATE'?{stateId:req.user.stateId}:req.user.role==='DISTRICT'?{districtId:req.user.districtId}:{};return ok(res,await prisma.project.findMany({where,include:{state:true,district:true},orderBy:{createdAt:'desc'}}))}
export async function createProject(req,res){const p=await prisma.project.create({data:{...req.body,ministryId:req.user.id,estimatedBudget:Number(req.body.estimatedBudget),areaRequired:Number(req.body.areaRequired)}});return ok(res,p,201)}
export async function getProject(req,res){const p=await prisma.project.findUnique({where:{id:req.params.id},include:{state:true,district:true,proposals:true,cases:{include:{landowner:{select:{id:true,name:true,email:true}},assignedOfficer:{select:{name:true}},parcel:true,compensation:true,payment:true}}}});return p?ok(res,p):fail(res,'Project not found.',404)}
export async function listProposals(req,res){const where={...(req.user.role==='STATE'?{stateId:req.user.stateId}:req.user.role==='DISTRICT'?{districtId:req.user.districtId}:{})};if(req.query.status)where.status=req.query.status;if(req.query.district)where.district={name:{contains:req.query.district,mode:'insensitive'}};return ok(res,await prisma.proposal.findMany({where,include:{project:true,state:true,district:true,createdBy:{select:{name:true,email:true}}},orderBy:{createdAt:'desc'}}))}
export async function createProposal(req,res){const project=await prisma.project.findFirst({where:{ministryId:req.user.id,stateId:req.body.stateId,districtId:req.body.districtId}});if(!project)return fail(res,'Create a project for the selected state and district first, or select matching project data.',400);const p=await prisma.proposal.create({data:{proposalNumber:`LP-${Date.now().toString().slice(-7)}`,projectId:project.id,createdById:req.user.id,...req.body,areaRequired:Number(req.body.areaRequired),estimatedBudget:Number(req.body.estimatedBudget),status:'SUBMITTED'}});await prisma.activityLog.create({data:{userId:req.user.id,proposalId:p.id,action:'PROPOSAL_CREATED',description:'Proposal created'}});return ok(res,p,201)}
export async function passToState(req,res){const {projectId,stateId,districtId,areaRequired,agency}=req.body;const project=await prisma.project.findUnique({where:{id:projectId},include:{state:true}});if(!project)return fail(res,'Project not found.',400);const targetState=await prisma.state.findUnique({where:{id:stateId}});if(!targetState)return fail(res,'State not found.',400);const district=districtId&&(await prisma.district.findFirst({where:{id:districtId,stateId}}))||await prisma.district.findFirst({where:{stateId},orderBy:{name:'asc'}});const p=await prisma.proposal.create({data:{proposalNumber:`LP-${Date.now().toString().slice(-7)}`,projectId,createdById:req.user.id,title:`${project.title} — handed over to State`,description:`Central Ministry handed over '${project.title}' to the ${targetState.name} Department${agency?` to be handled by ${agency}`:''}. Area required: ${areaRequired} acres.`,stateId,districtId:district?district.id:project.districtId,areaRequired:Number(areaRequired),estimatedBudget:project.estimatedBudget,agency:agency||null,status:'SENT_TO_STATE',submittedAt:new Date()}});await logActivity(prisma,{userId:req.user.id,proposalId:p.id,action:'PROPOSAL_FORWARDED',description:`Project passed to ${targetState.name}${agency?` — ${agency}`:''}`});const stateUser=await prisma.user.findFirst({where:{role:'STATE',stateId,isActive:true}});if(stateUser)await notify(prisma,{userId:stateUser.id,title:`${p.proposalNumber} handed to your state`,message:`Central Ministry passed '${project.title}' to your state${agency?` to be handled by ${agency}`:''}.`,type:'ACTION_REQUIRED'});return ok(res,p,201)}
export async function getProposal(req,res){const p=await prisma.proposal.findUnique({where:{id:req.params.id},include:{project:true,state:true,district:true,cases:{include:includeCase}}});return p?ok(res,p):fail(res,'Proposal not found.',404)}
export async function forward(req,res){try{return ok(res,await wf.forwardProposal(req.params.id,req.user.id))}catch(e){return fail(res,e.message,e.status||500)}}
export async function review(req,res){try{return ok(res,await wf.reviewProposal(req.params.id,req.user.id,req.body.decision,req.body.remarks))}catch(e){return fail(res,e.message,e.status||500)}}
export async function listCases(req,res){const where={...caseWhere(req.user)};if(req.query.status)where.status=req.query.status;if(req.query.search)where.OR=[{caseNumber:{contains:req.query.search,mode:'insensitive'}},{project:{title:{contains:req.query.search,mode:'insensitive'}}}];return ok(res,await prisma.case.findMany({where,include:includeCase,orderBy:{updatedAt:'desc'}}))}
export async function getCase(req,res){const c=await prisma.case.findFirst({where:{id:req.params.id,...caseWhere(req.user)},include:includeCase});return c?ok(res,c):fail(res,'Case not found or not accessible.',404)}
export async function assign(req,res){try{return ok(res,await wf.assignCase(req.params.id,req.body.officerId,req.user.id))}catch(e){return fail(res,e.message,e.status||500)}}
export async function survey(req,res){try{return ok(res,await wf.saveSurvey(req.params.id,req.user.id,req.body),201)}catch(e){return fail(res,e.message,e.status||500)}}
export async function getComp(req,res){const c=await prisma.compensation.findUnique({where:{caseId:req.params.id},include:{preparedBy:{select:{name:true}}}});return c?ok(res,c):fail(res,'No compensation offer found.',404)}
export async function offer(req,res){try{return ok(res,await wf.offerCompensation(req.params.id,req.user.id,Number(req.body.amount),req.body.basis),201)}catch(e){return fail(res,e.message,e.status||500)}}
export async function accept(req,res){try{return ok(res,await wf.decideCompensation(req.params.id,req.user.id,true))}catch(e){return fail(res,e.message,e.status||500)}}
export async function objection(req,res){try{return ok(res,await wf.decideCompensation(req.params.id,req.user.id,false),201)}catch(e){return fail(res,e.message,e.status||500)}}
export async function listObjections(req,res){const where=req.user.role==='LARR'?{}:req.user.role==='LANDOWNER'?{raisedById:req.user.id}:{};return ok(res,await prisma.objection.findMany({where,include:{case:{include:includeCase},raisedBy:{select:{name:true,email:true}},resolution:true},orderBy:{raisedAt:'desc'}}))}
export async function resolve(req,res){try{return ok(res,await wf.resolveObjection(req.params.id,req.user.id,req.body.decision,req.body.remarks))}catch(e){return fail(res,e.message,e.status||500)}}
export async function reject(req,res){try{return ok(res,await wf.resolveObjection(req.params.id,req.user.id,'REJECT',req.body.remarks||'Objection rejected'))}catch(e){return fail(res,e.message,e.status||500)}}
export async function payment(req,res){const p=await prisma.payment.findUnique({where:{caseId:req.params.id}});return p?ok(res,p):fail(res,'Payment not found.',404)}
export async function createPayment(req,res){try{return ok(res,await wf.completePayment(req.params.id,req.user.id),201)}catch(e){return fail(res,e.message,e.status||500)}}
export async function completePayment(req,res){try{return ok(res,await wf.completePayment(req.params.id,req.user.id))}catch(e){return fail(res,e.message,e.status||500)}}
export async function rr(req,res){const r=await prisma.rehabilitation.findUnique({where:{caseId:req.params.id}});return r?ok(res,r):fail(res,'R&R record not found.',404)}
export async function createRR(req,res){try{return ok(res,await wf.completeRR(req.params.id,req.user.id),201)}catch(e){return fail(res,e.message,e.status||500)}}
export async function completeRR(req,res){try{return ok(res,await wf.completeRR(req.params.id,req.user.id))}catch(e){return fail(res,e.message,e.status||500)}}
export async function possession(req,res){const p=await prisma.possession.findUnique({where:{caseId:req.params.id}});return p?ok(res,p):fail(res,'Possession record not found.',404)}
export async function createPossession(req,res){try{return ok(res,await wf.completePossession(req.params.id,req.user.id),201)}catch(e){return fail(res,e.message,e.status||500)}}
export async function completePossession(req,res){try{return ok(res,await wf.completePossession(req.params.id,req.user.id))}catch(e){return fail(res,e.message,e.status||500)}}
export async function listNotifications(req,res){return ok(res,await prisma.notification.findMany({where:{userId:req.user.id},orderBy:{createdAt:'desc'}}))}
export async function ministryProposals(req,res){
  const role=req.user.role;
  let where={id:'__none__'};
  if(role==='MINISTRY'){
    where={createdById:req.user.id};
  }else if(role==='STATE'){
    where={stateId:req.user.stateId};
  }else if(role==='DISTRICT'){
    where={districtId:req.user.districtId};
  }else if(role==='LANDOWNER'){
    const cases=await prisma.case.findMany({where:{landownerId:req.user.id},select:{proposalId:true}});
    where={id:{in:cases.map(c=>c.proposalId)}};
    if(!where.id.in.length)where={id:'__none__'};
  }
  const proposals=await prisma.proposal.findMany({
    where,
    include:{project:true,createdBy:{select:{id:true,name:true,role:true}}},
    orderBy:{createdAt:'desc'},
    take:50
  });
  return ok(res,proposals);
}
export async function readNotification(req,res){const n=await prisma.notification.updateMany({where:{id:req.params.id,userId:req.user.id},data:{isRead:true}});return ok(res,n)}
export async function documents(req,res){const where=req.user.role==='LANDOWNER'?{case:{landownerId:req.user.id}}:{};return ok(res,await prisma.document.findMany({where,include:{case:{select:{caseNumber:true}},uploadedBy:{select:{name:true}}},orderBy:{createdAt:'desc'}}))}
export async function addDocument(req,res){const c=await prisma.case.findUnique({where:{id:req.body.caseId}});if(!c)return fail(res,'Case not found.',404);const d=await prisma.document.create({data:{caseId:req.body.caseId,uploadedById:req.user.id,name:req.body.name,type:req.body.type,fileUrl:req.body.fileUrl||'#',mimeType:req.body.mimeType||'application/octet-stream',size:Number(req.body.size||0)}});return ok(res,d,201)}
export async function uploadDocument(req,res){const c=await prisma.case.findUnique({where:{id:req.body.caseId}});if(!c)return fail(res,'Case not found.',404);if(!req.file)return fail(res,'Choose a file to upload.',400);const fileUrl=`data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;const d=await prisma.document.create({data:{caseId:req.body.caseId,uploadedById:req.user.id,name:req.file.originalname,type:req.body.type||'Supporting Document',fileUrl,mimeType:req.file.mimetype,size:req.file.size}});return ok(res,d,201)}
export async function openDocument(req,res){const where=req.user.role==='LANDOWNER'?{id:req.params.id,case:{landownerId:req.user.id}}:{id:req.params.id};const d=await prisma.document.findFirst({where});if(!d||!d.fileUrl||d.fileUrl==='#')return fail(res,'File content is unavailable for this document.',404);const match=d.fileUrl.match(/^data:([^;]+);base64,(.+)$/);if(!match)return fail(res,'Invalid document file.',404);res.set('Content-Type',d.mimeType);res.set('Content-Disposition',`inline; filename="${d.name.replace(/"/g,'')}"`);return res.send(Buffer.from(match[2],'base64'))}
export async function deleteDocument(req,res){await prisma.document.delete({where:{id:req.params.id}});return ok(res,{message:'Document deleted.'})}
export async function dashboard(req,res){
  const role=req.user.role;
  const where=caseWhere(req.user);
  const proposalWhere=role==='STATE'?{stateId:req.user.stateId}:role==='DISTRICT'?{districtId:req.user.districtId}:{};
  const activityWhere=role==='STATE'?{proposal:{stateId:req.user.stateId}}:role==='DISTRICT'?{case:{districtId:req.user.districtId}}:role==='LANDOWNER'?{case:{landownerId:req.user.id}}:{};
  const docWhere=role==='LANDOWNER'?{case:{landownerId:req.user.id}}:{};
  const [cases,proposals,notifications,docs,activities]=await Promise.all([
    prisma.case.count({where}),
    prisma.proposal.count({where:proposalWhere}),
    prisma.notification.count({where:{userId:req.user.id,isRead:false}}),
    prisma.document.count({where:docWhere}),
    prisma.activityLog.findMany({ where: activityWhere, orderBy: {createdAt:'desc'}, take:8, include: { user:{select:{name:true}}, case:{select:{caseNumber:true}}, proposal:{select:{proposalNumber:true}} } })
  ]);
  const [byStatus,proposalStatus]=await Promise.all([
    prisma.case.groupBy({by:['status'],where,_count:{_all:true}}),
    prisma.proposal.groupBy({by:['status'],where:proposalWhere,_count:{_all:true}})
  ]);
  return ok(res,{stats:{cases,proposals,unreadNotifications:notifications,documents:docs},caseStatus:byStatus,proposalStatus,activities});
}
export async function timeline(req,res){
  const c = await prisma.case.findFirst({
    where:{id:req.params.id,...caseWhere(req.user)}
  });

  if(!c) return fail(res,'Case not found or not accessible.',404);

  const activities = await prisma.activityLog.findMany({
    where:{caseId:req.params.id},
    include:{
      user:{select:{name:true,role:true}},
      proposal:{select:{proposalNumber:true}}
    },
    orderBy:{createdAt:'asc'}
  });

  return ok(res,activities);
}

export async function activity(req,res){
  const activities = await prisma.activityLog.findMany({
    include:{
      user:{select:{name:true,email:true,role:true}},
      case:{select:{caseNumber:true}},
      proposal:{select:{proposalNumber:true}}
    },
    orderBy:{createdAt:'desc'},
    take:100
  });

  return ok(res,activities);
}
export async function readAll(req,res){
  return ok(
    res,
    await prisma.notification.updateMany({
      where:{
        userId:req.user.id,
        isRead:false
      },
      data:{
        isRead:true
      }
    })
  );
}
export async function listRegions(req,res){
  const regions=await prisma.state.findMany({
    include:{
      districts:{
        include:{
          cityVillages:{orderBy:{name:'asc'}}
        },
        orderBy:{name:'asc'}
      }
    },
    orderBy:{name:'asc'}
  });
  return ok(res,regions);
}
export async function searchLand(req,res){
  const q=String(req.query.surveyNumber||'').trim();
  if(!q)return fail(res,'Enter a survey number.',400);
  const parcel=await prisma.landParcel.findFirst({
    where:{surveyNumber:{equals:q}},
    include:{case:{include:{landowner:{select:{id:true,name:true,email:true,phone:true}},project:{select:{id:true,title:true,projectCode:true}},district:{include:{state:true}}}}}
  });
  return parcel?ok(res,{...parcel,case:parcel.case}):fail(res,'No land record found for that survey number.',404);
}
export async function getLandProfile(req,res){
  const p=await prisma.landownerProfile.findUnique({
    where:{userId:req.user.id},
    include:{district:{include:{state:true}}}
  });
  return ok(res,p||null);
}
export async function saveLandProfile(req,res){
  const {stateId,districtId,cityVillage}=req.body;
  const district=await prisma.district.findFirst({where:{id:districtId,stateId}});
  if(!district)return fail(res,'Invalid district for the selected state.',400);
  const p=await prisma.landownerProfile.upsert({
    where:{userId:req.user.id},
    create:{userId:req.user.id,stateId,districtId,village:cityVillage,address:req.body.address||'',taluk:req.body.taluk||''},
    update:{stateId,districtId,village:cityVillage,address:req.body.address||'',taluk:req.body.taluk||''},
    include:{district:{include:{state:true}}}
  });
  return ok(res,p);
}

const SETTING_LOGIN_BACKGROUND='LOGIN_BACKGROUND';

export async function getLoginBackground(req,res){
  const s=await prisma.appSetting.findUnique({where:{key:SETTING_LOGIN_BACKGROUND}});
  return ok(res,{key:SETTING_LOGIN_BACKGROUND,value:s?s.value:null});
}

export async function setLoginBackground(req,res){
  if(!req.file)return fail(res,'Choose an image to upload.',400);
  if(!String(req.file.mimetype).startsWith('image/'))return fail(res,'Only image files are allowed.',400);
  const value=`data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  const s=await prisma.appSetting.upsert({
    where:{key:SETTING_LOGIN_BACKGROUND},
    create:{key:SETTING_LOGIN_BACKGROUND,value},
    update:{value}
  });
  return ok(res,{key:s.key},201);
}

export async function clearLoginBackground(req,res){
  await prisma.appSetting.delete({where:{key:SETTING_LOGIN_BACKGROUND}}).catch(()=>{});
  return ok(res,{message:'Login background removed.'});
}

export async function rehabilitated(req,res){
  const cases=await prisma.case.findMany({
    where:{rr:{status:'COMPLETED'}},
    include:includeCase,
    orderBy:{updatedAt:'desc'}
  });
  return ok(res,cases);
}