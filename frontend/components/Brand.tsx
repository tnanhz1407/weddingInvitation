"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useId,useRef,useState} from "react";
const links=[{href:"/templates",text:"Mẫu thiệp"},{href:"/#features",text:"Tính năng"},{href:"/#howItWorks",text:"Cách tạo"},{href:"/pricing",text:"Bảng giá"},{href:"/guide",text:"Cẩm nang"}];
export default function Brand(){
 const [open,setOpen]=useState(false);const id=useId(),toggle=useRef<HTMLButtonElement>(null);
 const pathname=usePathname();
 useEffect(()=>{setOpen(false)},[pathname]);
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);toggle.current?.focus()}};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[open]);
 return <header className="site-header brand-v3" data-menu-open={open}>
   <div className="nav-inner">
     <Link className="wordmark brand-logo" href="/" aria-label="Mùa Thương, trang chủ"><span className="brand-symbol" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><ellipse cx="12" cy="16" rx="9" ry="10" stroke="currentColor" strokeWidth="1.5"/><ellipse cx="20" cy="16" rx="9" ry="10" stroke="currentColor" strokeWidth="1.5"/><path d="M16 5v5m-2-2h4" stroke="currentColor" strokeWidth="1.2"/></svg></span><span>Mùa <i>Thương</i><small>WEDDING INVITATIONS</small></span></Link>
     <button ref={toggle} type="button" className="nav-toggle" aria-expanded={open} aria-controls={id} data-mobile-menu-toggle onClick={()=>setOpen(!open)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={open?"M5 5l14 14M19 5L5 19":"M4 6h16M4 12h16M4 18h16"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg><span>{open?"Đóng":"Menu"}</span></button>
     <nav id={id} className="nav-links" aria-label="Điều hướng chính">
       {links.map(link=><Link key={link.href} href={link.href} aria-current={pathname===link.href?"page":undefined} onClick={()=>setOpen(false)}>{link.text}</Link>)}
       <Link href="/dashboard" className="mobile-account" onClick={()=>setOpen(false)}>Thiệp của tôi</Link>
       <Link href="/login" className="mobile-account" onClick={()=>setOpen(false)}>Đăng nhập</Link>
     </nav>
     <div className="nav-account"><Link className="desktop-login" href="/login">Đăng nhập</Link><Link className="btn small" href="/editor">Tạo thiệp <span aria-hidden="true">↗</span></Link></div>
   </div>
 </header>
}
