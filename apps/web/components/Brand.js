import Link from 'next/link';
export default function Brand(){return <header className="site-header"><Link className="wordmark" href="/">mùa <i>thương</i><span>✳</span></Link><nav aria-label="Điều hướng"><Link href="/#templates">Mẫu thiệp</Link><Link href="/dashboard">Thiệp của tôi</Link><Link className="btn small" href="/editor">Tạo thiệp</Link></nav></header>}
