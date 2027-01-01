export async function logActivity(tx,{userId,caseId=null,proposalId=null,action,description}){return tx.activityLog.create({data:{userId,caseId,proposalId,action,description}})}
export async function notify(tx,{userId,title,message,type='INFO'}){return tx.notification.create({data:{userId,title,message,type}})}
