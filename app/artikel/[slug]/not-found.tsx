import "@/components/darinol.css";
import "./article-page.css";

export default function ArticleNotFound() {
  return (
    <main className="dn-root dn-article-root">
      <div className="dn-orb dn-orb-1" aria-hidden="true" />
      <header className="dn-header dn-article-header">
        <div className="dn-wrap dn-header-in">
          <a href="/" className="dn-logo">Darinol<span className="dn-accent">.</span></a>
          <a href="/" className="dn-btn dn-glass dn-btn-sm dn-article-back">Kembali ke radar</a>
        </div>
      </header>
      <section className="dn-glass dn-article-empty" role="status">
        <span className="dn-article-pill"><span className="dn-dot" />Artikel tidak tersedia</span>
        <h1>Ringkasan ini belum bisa dibuka.</h1>
        <p>
          Berita mungkin sudah tidak tersedia di feed sumber. Kembali ke radar untuk melihat
          berita terbaru dan ringkasan yang masih aktif.
        </p>
        <a href="/" className="dn-btn dn-btn-primary">Kembali ke radar <span aria-hidden="true">→</span></a>
      </section>
    </main>
  );
}
