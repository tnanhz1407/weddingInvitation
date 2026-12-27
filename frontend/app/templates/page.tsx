import Link from "next/link";
import type { SearchParams } from "../../types/invitation";
import Brand from "../../components/Brand";
import Footer from "../../components/Footer";
import TemplateCards from "../../components/TemplateCards";
import { templates, categories, filterTemplates } from "../../lib/templates";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const category =
    typeof params.category === "string" && categories.includes(params.category)
      ? params.category
      : "Tất cả";
  const q = typeof params.q === "string" ? params.q.slice(0, 100) : "";
  const items = filterTemplates(category, q);
  return (
    <>
      <Brand />
      <main className="catalog-page">
        <div className="wrap">
          <div className="catalog-title">
            <p className="kicker">— MẪU THIỆP —</p>
            <h1>Kho mẫu thiệp cưới</h1>
            <p>{templates.length} mẫu thiết kế độc quyền · xem thử miễn phí</p>
            <div className="line-heart">♡</div>
          </div>
          <search>
            <form className="catalog-search" method="GET" action="/templates">
              <label htmlFor="search-templates">Tìm mẫu thiệp</label>
              <div className="actions flex flex-wrap items-center">
                <input
                  id="search-templates"
                  name="q"
                  type="search"
                  placeholder="Tìm tên hoặc phong cách…"
                  defaultValue={q}
                  maxLength={100}
                />
                {category !== "Tất cả" && (
                  <input name="category" type="hidden" value={category} />
                )}
                <button className="btn" type="submit">
                  Tìm mẫu
                </button>
              </div>
            </form>
          </search>
          <nav
            className="filter-pills flex flex-wrap"
            aria-label="Lọc theo phong cách"
          >
            {categories.map((c) => {
              const p = new URLSearchParams();
              if (c !== "Tất cả") p.set("category", c);
              if (q) p.set("q", q);
              return (
                <Link
                  key={c}
                  href={"/templates" + (p.size ? "?" + p : "")}
                  aria-current={c === category ? "page" : undefined}
                  className={c === category ? "active" : ""}
                >
                  {c}
                </Link>
              );
            })}
          </nav>
          <p className="results-count">{items.length} mẫu phù hợp</p>
          {items.length ? (
            <TemplateCards items={items} />
          ) : (
            <div className="panel empty">
              <h2>Chưa tìm thấy mẫu phù hợp</h2>
              <Link href="/templates" className="btn">
                Xem tất cả mẫu
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
