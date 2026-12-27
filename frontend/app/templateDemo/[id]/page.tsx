import Link from "next/link";
import { notFound } from "next/navigation";
import Brand from "../../../components/Brand";
import Footer from "../../../components/Footer";
import Invitation from "../../../components/Invitation";
import InvitationExperience from "../../../components/InvitationExperience";
import { templates, sample } from "../../../lib/templates";
export default async function Demo({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = templates.find((x) => x.id === id);
  if (!t) return notFound();
  return (
    <>
      <Brand />
      <main className="wrap demo-template">
        <div className="demo-copy">
          <Link href="/templates" className="text-link">
            ← Kho mẫu
          </Link>
          <p className="kicker">XEM THỬ THIỆP</p>
          <h1>{t.name}</h1>
          <p>
            {t.desc} · {t.category}
          </p>
          <p>
            Thiệp minh họa với nội dung và ảnh mẫu. Khi dùng mẫu, bạn thay bằng
            câu chuyện của chính mình.
          </p>
          <Link href={"/editor?template=" + t.id} className="btn">
            Dùng mẫu này →
          </Link>
        </div>
        <div className="demo-invitation">
          <InvitationExperience data={{...sample,template:t.id}}><Invitation data={{ ...sample, template: t.id }} preview /></InvitationExperience>
        </div>
      </main>
      <Footer />
    </>
  );
}
