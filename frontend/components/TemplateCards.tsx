import Link from "next/link";
import type { Template } from "../types/invitation";
import { sample, displayDate } from "../lib/templates";
export default function TemplateCards({ items }: { items: Template[] }) {
  return (
    <div className="catalog-grid grid w-full">
      {items.map((t) => (
        <article className="catalog-card" key={t.id}>
          <Link
            href={"/templateDemo/" + t.id}
            className={"portrait-card " + t.style}
            aria-label={"Xem mẫu " + t.name}
          >
            <div
              className={"portrait-photo portrait-" + t.photo}
              aria-hidden="true"
            />
            <div className="portrait-overlay grid justify-items-center text-center">
              <span>THE WEDDING OF</span>
              <b>
                {sample.groom}
                <em>&amp;</em>
                {sample.bride}
              </b>
              <small>{displayDate(sample.date)}</small>
            </div>
            <span className="portrait-frame" aria-hidden="true" />
          </Link>
          <div className="catalog-info flex flex-col">
            <div>
              {t.badge && <span className="badge">{t.badge}</span>}
              <h3>{t.name}</h3>
              <p>
                {t.category} · {t.desc.split(" · ")[0]}
              </p>
            </div>
            <Link href={"/editor?template=" + t.id} className="outline small">
              Dùng mẫu →
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
