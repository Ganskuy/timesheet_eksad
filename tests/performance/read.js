import http from "k6/http";
import {check,sleep} from "k6";
export const options={noCookiesReset:true,vus:Number(__ENV.VUS||3),duration:__ENV.DURATION||"15s",thresholds:{http_req_failed:["rate<0.01"],checks:["rate==1"]}};
let authenticated=false;
export default function(){
 if(!authenticated){
   const csrf=http.get(__ENV.BASE+"/api/auth/csrf").json("token");
   const r=http.post(__ENV.BASE+"/api/auth/login",JSON.stringify({email:__ENV.USER_EMAIL,password:__ENV.USER_PASSWORD}),{headers:{"Content-Type":"application/json","X-CSRF-TOKEN":csrf}});
   if(!check(r,{"signed in":r=>r.status===200}))return;
   authenticated=true;
 }
 const report=http.get(__ENV.BASE+"/api/reports/timesheets");
 check(report,{"report returned":r=>r.status===200 && r.json("totalEntries")>=0});
 sleep(0.2);
}
