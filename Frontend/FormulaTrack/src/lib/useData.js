import { useEffect, useState } from 'react';
import { getList, request } from './api';
export function useRemote(path, {list=true}={}) {
  const [state,setState] = useState({data:null,loading:true,error:null});
  const [version,refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState(s => ({...s,loading:true,error:null}));
    (list?getList(path,{signal:controller.signal}):request(path,{signal:controller.signal})).then(data => setState({data,loading:false,error:null})).catch(e => {if(!controller.signal.aborted)setState({data:null,loading:false,error:e.message})});
    return () => controller.abort();
  }, [path,version,list]);
  return {...state,refresh:()=>refresh(x=>x+1)};
}
