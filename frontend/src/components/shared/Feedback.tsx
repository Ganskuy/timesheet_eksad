import { useEffect } from "react";
export function Notice({message,clear}:{message:string,clear:()=>void}){
 useEffect(()=>{const timer=window.setTimeout(clear,6000);return ()=>window.clearTimeout(timer);},[message,clear]);
 return <div className="notice" role="status">{message}<button type="button" onClick={clear} aria-label="Dismiss notification">×</button></div>;
}
export function LoadingRows(){
 return <div role="status" aria-label="Loading activities" aria-busy="true" className="skeleton"><i/><i/><i/></div>;
}
