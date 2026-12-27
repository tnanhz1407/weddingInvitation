"use client";
import {useEffect,useId,useRef,useState,type ReactNode} from "react";
import type {InvitationFields} from "../types/invitation";
import {templates} from "../lib/templates";
import {weddingDateParts} from "../lib/wedding-date";

/** A short, deliberate opening interaction. The invitation stays reachable
 * by "Bỏ qua" and always opens immediately in reduced-motion mode. */
export default function InvitationExperience({data,children}:{data:InvitationFields;children:ReactNode}){
 const [state,setState]=useState<"closed"|"opening"|"opened">("closed");
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const content=useRef<HTMLDivElement>(null);const id=useId();
 const theme=templates.find(t=>t.id===data.template)??templates[0];
 const date=weddingDateParts(data.date);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 const finish=()=>{if(timer.current)clearTimeout(timer.current);setState("opened")};
 const open=()=>{
  if(state!=="closed")return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){finish();return}
  setState("opening");timer.current=setTimeout(finish,1000);
 };
 useEffect(()=>{if(state==="opened")content.current?.focus({preventScroll:true})},[state]);
 return <div className={"invite-experience "+theme.style} data-opening-state={state}>
   {state!=="opened"&&<div className="envelope-stage">
     <div className="envelope-background" aria-hidden="true"/>
     <div className="envelope-shell">
      <div className="envelope-letter"><div className="letter-border"/><p className="invitation-kicker">TRÂN TRỌNG KÍNH MỜI</p><h2>{data.groom}<i>&amp;</i>{data.bride}</h2><p>{date?date.day+" · "+date.month+" · "+date.year:"Ngày vui của chúng mình"}</p></div>
      <div className="envelope-fold" aria-hidden="true"/>
      <button className="wax-seal" type="button" disabled={state==="opening"} aria-label="Mở thiệp cưới" aria-controls={id} data-open-envelope onClick={open}><span aria-hidden="true">♡</span></button>
     </div>
     <button type="button" className="btn open-invitation" disabled={state==="opening"} data-open-envelope onClick={open}>{state==="opening"?"Đang mở thiệp…":"Mở thiệp cưới"}</button>
     <button type="button" className="envelope-skip" data-skip-envelope onClick={finish}>Bỏ qua hiệu ứng</button>
     <p className="envelope-note" role="status">Một lời mời dành riêng cho bạn.</p>
   </div>}
   <div id={id} className="opened-invitation" ref={content} tabIndex={-1} hidden={state!=="opened"}>{children}</div>
 </div>
}
