"use client";
import {useEffect,useState} from "react";
import {weddingCountdown} from "../lib/wedding-date";
const labels=["Ngày","Giờ","Phút","Giây"];
export default function Countdown({date,time}:{date:string;time:string}){
 const [value,setValue]=useState<number[]|null>(null);
 useEffect(()=>{
   const tick=()=>setValue(weddingCountdown(date,time||"00:00"));
   tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer);
 },[date,time]);
 return <section className="countdown-section">
   <p className="invitation-kicker">CÙNG ĐẾM NGƯỢC</p>
   <h3>Chờ ngày chung đôi</h3>
   <div className="countdown grid grid-cols-4" aria-label="Đếm ngược đến ngày cưới" data-countdown-date={date} data-countdown-time={time}>
    {(value??[0,0,0,0]).map((n,i)=><div key={labels[i]}><b>{value?String(n).padStart(2,"0"):"--"}</b><span>{labels[i]}</span></div>)}
   </div>
 </section>
}
