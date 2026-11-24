import {afterEach,expect,it,vi} from "vitest";
import {cache,request} from "../../src/api";
afterEach(()=>{cache.clear();vi.unstubAllGlobals();});
it("expires a protected session and removes private reports",async()=>{
 cache.setQueryData(["/me"],{id:1,role:"ADMIN"});cache.setQueryData(["/reports/timesheets"],{totalMinutes:120});
 vi.stubGlobal("fetch",vi.fn().mockResolvedValue(Response.json({detail:"Sign in required"},{status:401})));
 await expect(request("/projects")).rejects.toThrow("Sign in required");
 expect(cache.getQueryData(["/reports/timesheets"])).toBeUndefined();
 expect(cache.getQueryData(["/me"])).toBeNull();
});
it("clears an administrator's cached rows when the current role changes",async()=>{
 cache.setQueryData(["/me"],{id:1,role:"ADMIN"});cache.setQueryData(["/users"],[{id:2}]);
 vi.stubGlobal("fetch",vi.fn().mockResolvedValue(Response.json({id:1,role:"USER"})));
 await expect(request("/me")).resolves.toEqual({id:1,role:"USER"});
 expect(cache.getQueryData(["/users"])).toBeUndefined();
});
it("stops a mutation if its CSRF initialization fails",async()=>{
 const fetcher=vi.fn().mockResolvedValue(new Response(null,{status:503}));vi.stubGlobal("fetch",fetcher);
 await expect(request("/timesheets","POST",{})).rejects.toThrow("Unable to establish a session");
 expect(fetcher).toHaveBeenCalledTimes(1);
});
