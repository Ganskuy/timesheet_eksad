try { rs.status() } catch(e) { if(e.code !== 94) throw e; rs.initiate({_id:"rs0",members:[{_id:0,host:"mongodb:27017"}]}) }
for(let i=0;i<90 && !db.hello().isWritablePrimary;i++) sleep(1000);
if(!db.hello().isWritablePrimary) quit(1);
const lab=db.getSiblingDB("timesheet");
for(const [user,password,role] of [["worker",process.env.CDC_PASSWORD,"readWrite"],["report",process.env.APP_PASSWORD,"read"]]){
 if(!lab.getUser(user)) lab.createUser({user,pwd:password,roles:[{role,db:"timesheet"}]});
}
