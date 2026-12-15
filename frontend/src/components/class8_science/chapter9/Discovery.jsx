import React, { createContext, useContext, useEffect, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { SoundToggle, playFeedback } from '../ScienceDiscoveries.jsx';
export { playFeedback };

const Mission=createContext(null),key='curiosity-ch9-discoveries-v1';
let memory={};
const activeIds=['solution','saturation','concentration','warming','oxygen','egg','density','lab','meniscus','balloon','ice','pressure'];
export function discoveries(){
  try{
    const saved=JSON.parse(sessionStorage.getItem(key)||'{}');
    return Object.fromEntries(activeIds.filter(id=>saved?.[id]).map(id=>[id,true]));
  }catch{return memory;}
}
export function useDiscovery(id,reached){
  useEffect(()=>{
    if(!reached)return;const done=discoveries();if(done[id])return;
    memory={...done,[id]:true};try{sessionStorage.setItem(key,JSON.stringify(memory));}catch{}
    window.dispatchEvent(new Event('ch9-discovery'));playFeedback();
  },[id,reached]);
}
export function DiscoveryScope({id,prompt,children}){
  const [done,setDone]=useState(discoveries);
  useEffect(()=>{const refresh=()=>setDone(discoveries());window.addEventListener('ch9-discovery',refresh);return()=>window.removeEventListener('ch9-discovery',refresh);},[]);
  return <Mission.Provider value={{id,prompt,done:!!done[id]}}>
    <div className="discovery-toolbar"><span>{Object.keys(done).length}/{activeIds.length} discoveries</span><progress aria-label="Chapter 9 discoveries" max={activeIds.length} value={Object.keys(done).length}/><SoundToggle/></div>
    {children}
  </Mission.Provider>;
}
export function GuidedScene({prompt,...props}){
  const mission=useContext(Mission);
  const findings={solution:'Dissolved salt spreads through water; sand settles.',saturation:'At this temperature, more stirring still leaves salt behind.',concentration:'Different amounts can have the same concentration.',warming:'Warmer water can dissolve more baking soda.',oxygen:'Warmer water holds less dissolved oxygen.',egg:'Changing the water can make the same egg float.',density:'Equal masses can occupy different volumes.',lab:'Mass divided by volume gives the stone’s density.',meniscus:'Read the bottom of the meniscus at eye level.',air:'The same air expands when heated, so its density falls.',ice:'Ice has a more open structure and lower density.',pressure:'The same air in less space has greater density.'};
  return <Scene {...props} prompt={prompt ?? (mission?.done ? `✓ ${findings[mission.id]}` : mission?.prompt)}/>;
}
