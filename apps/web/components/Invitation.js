import {templates, displayDate} from '../lib/templates';
export default function Invitation({data,compact=false,children}){
 const theme=templates.find(t=>t.id===data.template)||templates[0];
 return <article className={'invitation '+theme.style+(compact?' mini':'')}>
  <div className="ornament" aria-hidden="true">{theme.symbol}</div>
  <p className="eyebrow">Trân trọng kính mời</p>
  <p className="invitation-caption">LỄ THÀNH HÔN</p>
  <h2>{data.groom||'Tên chú rể'}<span>&amp;</span>{data.bride||'Tên cô dâu'}</h2>
  <div className="divider" aria-hidden="true"><b></b>✦<b></b></div>
  <p className="date">{displayDate(data.date)}</p>
  {!compact&&<>
   <p className="time">{data.time||'Giờ đón khách'} · {data.venue||'Địa điểm'}</p>
   <p className="address">{data.address}</p>
   <p className="message">{data.message||'Rất mong được gặp bạn trong ngày vui của chúng mình.'}</p>
   {data.address&&<a className="outline" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(data.address)}>Xem chỉ đường ↗</a>}
   {children}
  </>}
  <div className="ornament bottom" aria-hidden="true">{theme.symbol}</div>
 </article>
}
