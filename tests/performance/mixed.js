import http from "k6/http";
import {check,fail,sleep} from "k6";
export const options={
 noCookiesReset:true,vus:Number(__ENV.VUS||3),duration:__ENV.DURATION||"15s",
 summaryTrendStats:["avg","med","p(95)","p(99)","max"],
 thresholds:{http_req_failed:["rate<0.01"],checks:["rate==1"],"http_req_duration{operation:report}":["p(95)<500"]}
};
let token,project;
function call(method,path,data,expected,operation){
 const response=http.request(method,__ENV.BASE+"/api"+path,data==null?null:JSON.stringify(data),{headers:{"Content-Type":"application/json","X-CSRF-TOKEN":token||""},tags:{name:operation,operation}});
 if(!check(response,{[operation+" status"]:r=>r.status===expected}))fail(operation+" returned "+response.status);
 return expected===204?null:response.json();
}
export default function(){
 if(!token){
   token=call("GET","/auth/csrf",null,200,"csrf").token;
   const admin=__VU===1;
   call("POST","/auth/login",{email:admin?__ENV.ADMIN_EMAIL:__ENV.USER_EMAIL,password:admin?__ENV.ADMIN_PASSWORD:__ENV.USER_PASSWORD},200,"login");
   token=call("GET","/auth/csrf",null,200,"csrf").token;
   project=call("GET","/projects",null,200,"projects")[0].id;
 }
 call("GET","/timesheets?size=25&page=0",null,200,"list");
 call("GET","/reports/timesheets",null,200,"report");
 if(__VU!==1){
   const body={project_id:project,activity:"Benchmark fixture",duration_minutes:30,work_date:"2026-02-28"};
   const id=call("POST","/timesheets",body,201,"create").id;
   call("PUT","/timesheets/"+id,{...body,duration_minutes:60},200,"update");
   call("DELETE","/timesheets/"+id,null,204,"delete");
 }
 sleep(.2);
}
