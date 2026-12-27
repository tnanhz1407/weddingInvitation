import Link from 'next/link';
import Brand from '../components/Brand';
import Invitation from '../components/Invitation';
import {templates,sample} from '../lib/templates';
export default function Home(){return <><Brand/><main>
 <section className="hero wrap"><div className="hero-copy"><p className="eyebrow">NƠI HẠNH PHÚC BẮT ĐẦU</p><h1>Một lời mời.<br/><em>Muôn lời yêu.</em></h1><p>Thiệp cưới trực tuyến mang dấu ấn của riêng hai bạn. Tạo mẫu, kể chuyện tình yêu và gửi tới những người thương chỉ bằng một đường link.</p><div className="actions"><Link className="btn" href="/editor">Bắt đầu tạo thiệp ↗</Link><a className="text-link" href="#templates">Khám phá mẫu</a></div><div className="hero-stats"><span>✧ Tự do tùy chỉnh</span><span>✧ Chia sẻ ngay</span></div></div>
 <div className="hero-art"><div aria-hidden="true" className="gold-ring ring-one"></div><div aria-hidden="true" className="gold-ring ring-two"></div><div className="hero-card"><Invitation data={sample} compact/></div><div className="floating-note">gửi một chút<br/><i>hạnh phúc.</i></div></div>
 </section><section className="wrap section" id="templates"><p className="eyebrow">DÀNH CHO CÂU CHUYỆN CỦA BẠN</p><h2>Chọn phong cách thiệp</h2><p className="muted">Ba mẫu riêng biệt, chỉnh sửa nội dung mà không cần thiết kế.</p>
 <div className="template-grid">{templates.map(t=><article className="template-card" key={t.id}><Invitation data={{...sample,template:t.id}} compact/><div className="template-info"><div><h3>{t.name}</h3><p>{t.desc}</p></div><Link href={'/editor?template='+t.id} className="outline">Chọn mẫu</Link></div></article>)}</div>
 </section><section className="wrap section steps"><h2>Ba bước, một lời mời</h2>{['Chọn mẫu thiệp','Thêm câu chuyện của bạn','Xuất bản và gửi link'].map((s,i)=><div key={s}><p className="eyebrow">0{i+1}</p><h3>{s}</h3></div>)}</section>
 </main><footer>mùa thương · Tạo nên ngày vui của riêng bạn.</footer></>}
