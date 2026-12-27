import type {ReactNode} from "react";
import type {InvitationFields} from "../types/invitation";
import {templates,displayDate} from "../lib/templates";
import {weddingDateParts} from "../lib/wedding-date";
import Countdown from "./Countdown";
function validPhoto(value:string){
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password}catch{return false}
}
function Flourish({kind}:{kind:string}){
 if(kind==="classic"||kind==="lotus")return <svg className="flourish" viewBox="0 0 120 42" fill="none" aria-hidden="true"><path d="M5 35 Q35 35 60 8 Q85 35 115 35 M24 35 Q43 15 60 35 Q77 15 96 35 M60 8 Q49 17 60 22 Q71 17 60 8" stroke="currentColor" strokeWidth="1.2"/><circle cx="60" cy="5" r="2.5" fill="currentColor"/></svg>;
 if(kind==="velvet"||kind==="pearl")return <svg className="flourish" viewBox="0 0 120 42" fill="none" aria-hidden="true"><path d="M4 21h35q12-24 21 0q9-24 21 0h35M4 21h35q12 24 21 0q9 24 21 0h35M60 13l8 8-8 8-8-8z" stroke="currentColor" strokeWidth="1.2"/></svg>;
 return <svg className="flourish" viewBox="0 0 120 42" fill="none" aria-hidden="true"><path d="M8 35C29 13 46 34 60 17C74 34 91 13 112 35M60 17V4M19 27q-8-15 9-14q4 8-9 14m17-4q-4-12 10-11q4 8-10 11m65 4q8-15-9-14q-4 8 9 14m-17-4q4-12-10-11q-4 8 10 11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><path d="M60 21q-8-11-4-15q4-4 4 4q0-8 4-4q4 4-4 15" fill="currentColor"/></svg>;
}
export default function Invitation({data,compact=false,preview=false,children}:{data:InvitationFields;compact?:boolean;preview?:boolean;children?:ReactNode}){
 const theme=templates.find(t=>t.id===data.template)??templates[0];
 const custom=validPhoto(data.photo_url);
 const date=weddingDateParts(data.date);
 const bride=data.bride||"Tên cô dâu",groom=data.groom||"Tên chú rể";
 return <article className={"invitation invitation-v3 "+theme.style+(compact?" mini":"")} data-theme={theme.id}>
   <div className="theme-lines" aria-hidden="true"/>
   {compact?<><Flourish kind={theme.id}/><p className="invitation-kicker">LỄ THÀNH HÔN</p><h2><span data-invite-groom>{groom}</span><i>&amp;</i><span data-invite-bride>{bride}</span></h2><p className="date">{displayDate(data.date)}</p><Flourish kind={theme.id}/></>:<>
    <section className="invitation-hero">
     <p className="invitation-kicker">THIỆP MỜI LỄ THÀNH HÔN</p>
     {(custom||preview)&&<div className="invite-cover">
       {custom?<img src={data.photo_url} alt="Ảnh cưới của cô dâu và chú rể" referrerPolicy="no-referrer" fetchPriority="high"/>:<div className={"portrait-photo portrait-"+theme.photo} aria-hidden="true"/>}
       <div className="photo-inner-frame" aria-hidden="true"/>
       {!custom&&<small className="sample-photo">Ảnh minh họa</small>}
     </div>}
     <Flourish kind={theme.id}/>
     <p className="invitation-caption">Trân trọng kính mời</p>
     <h2><span data-invite-groom>{groom}</span><i>&amp;</i><span data-invite-bride>{bride}</span></h2>
     <div className="invite-date-card">
      <p className="invite-weekday" data-invite-weekday>{date?.weekday??"Ngày vui"}</p>
      <div className="date-trio"><div><span>THÁNG</span><b data-invite-month>{date?.month??"--"}</b></div><strong data-invite-day>{date?.day??"--"}</strong><div><span>NĂM</span><b data-invite-year>{date?.year??"----"}</b></div></div>
      <p data-invite-time>{data.time||"Giờ đón khách"}</p>
     </div>
     <p className="invitation-welcome" data-invite-message>{data.message||"Rất mong có bạn chung vui trong ngày đặc biệt của chúng mình."}</p>
    </section>
    <section className="invite-section countdown-wrapper"><Flourish kind={theme.id}/><Countdown date={data.date} time={data.time}/></section>
    {data.story&&<section className="invite-section invite-story">
      <p className="invitation-kicker">CHUYỆN CỦA CHÚNG MÌNH</p><h3>Yêu và được yêu</h3><div className="story-rule" aria-hidden="true">♡</div><p data-invite-story>{data.story}</p>
    </section>}
    <section className="invite-section invite-details">
      <p className="invitation-kicker">HẸN BẠN TẠI</p><h3>Ngày vui của hai đứa</h3>
      <div className="venue-card"><div className="venue-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 21c3-4 7-8.2 7-12a7 7 0 1 0-14 0c0 3.8 4 8 7 12Z" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5"/></svg></div><div><p className="venue-title" data-invite-venue>{data.venue||"Địa điểm"}</p><p className="venue-address" data-invite-address>{data.address||"Địa chỉ"}</p><p className="venue-time">Đón khách · {data.time||"Giờ đón khách"} · {date?displayDate(data.date):"Chưa chọn ngày"}</p></div></div>
      {data.address&&<a className="outline full-width" target="_blank" rel="noreferrer" href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(data.address)}>Xem bản đồ và chỉ đường ↗</a>}
    </section>
    <section className="invite-section invite-timeline"><p className="invitation-kicker">LỊCH TRÌNH</p><h3>Khoảnh khắc bên nhau</h3><ol><li><span className="timeline-dot">01</span><div><b>{data.time||"Giờ đón khách"}</b><h4>Đón khách mời</h4><p>Gặp gỡ và chụp ảnh cùng cô dâu chú rể.</p></div></li><li><span className="timeline-dot">02</span><div><h4>Lễ thành hôn</h4><p>Cùng chứng kiến lời hứa của hai chúng mình.</p></div></li><li><span className="timeline-dot">03</span><div><h4>Chung vui & nâng ly</h4><p>Những câu chuyện, tiếng cười và lời chúc.</p></div></li></ol><small>Thứ tự chương trình mang tính minh họa; giờ chính xác xem mục địa điểm.</small></section>
    {data.dress_code&&<section className="invite-section dress-section"><p className="invitation-kicker">DRESS CODE</p><h3>Sắc màu của ngày vui</h3><div className="dress-swatches" aria-hidden="true"><span/><span/><span/></div><p data-invite-dress>{data.dress_code}</p></section>}
    {children&&<section className="invite-section invite-rsvp-section"><p className="invitation-kicker">HẸN GẶP BẠN</p><h3>Chờ lời hồi đáp</h3>{children}</section>}
    <section className="invite-thanks"><Flourish kind={theme.id}/><h3>Xin cảm ơn!</h3><p>Vì đã trở thành một phần trong ngày hạnh phúc của chúng mình.</p><strong>{groom} &amp; {bride}</strong></section>
   </>}
 </article>
}
