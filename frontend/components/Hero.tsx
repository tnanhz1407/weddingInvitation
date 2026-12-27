"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
const petals=[{x:"12%",delay:"0s",size:"10px"},{x:"32%",delay:".12s",size:"16px"},{x:"55%",delay:".3s",size:"12px"},{x:"73%",delay:".45s",size:"15px"},{x:"92%",delay:".15s",size:"10px"}];
export default function Hero(){
 const [replaying,setReplaying]=useState(false);const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const replay=()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(timer.current)clearTimeout(timer.current);setReplaying(true);timer.current=setTimeout(()=>setReplaying(false),1700)};
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 return <section className={"hero-v3"+(replaying?" replaying":"")} id="top">
   <div className="hero-visual"><div className="hero-photo"/><div className="hero-photo-caption"><span>THE WEDDING EDIT</span><i>Ngày đẹp nhất, cùng nhau.</i></div>
    <div className="hero-corner-note"><span>♡</span><div><strong>Một lời mời</strong><small>cho cả một đời thương</small></div></div>
    <div className="hero-petal-layer" aria-hidden="true">{petals.map((p,i)=><span key={i} style={{left:p.x,animationDelay:p.delay,width:p.size,height:p.size}}/>)}</div>
   </div>
   <div className="hero-v3-content">
     <p className="hero-tag"><span aria-hidden="true">✦</span> THIỆP CƯỚI ĐIỆN TỬ</p>
     <h1>Ngày mình yêu,<br/><em>ngày mình cưới.</em></h1>
     <p className="hero-description">Một tấm thiệp xinh đẹp để kể câu chuyện của hai bạn. Tạo và gửi lời mời, nhận lời chúc và xác nhận tham dự ngay trên điện thoại.</p>
     <div className="hero-buttons"><Link className="btn" href="/editor">Tạo thiệp miễn phí <span aria-hidden="true">↗</span></Link><Link className="outline" href="/templates">Xem bộ sưu tập</Link></div>
     <div className="hero-benefits"><span>✓ Không cần cài app</span><span>✓ Chỉnh sửa dễ dàng</span><span>✓ Link & QR</span></div>
     <button type="button" className="hero-replay" data-hero-replay onClick={replay}>↻ Xem hiệu ứng mở cổng</button>
   </div>
 </section>
}
