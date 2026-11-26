import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tentang",
  description:
    "Kenali Darinol, radar tren yang mengumpulkan sinyal berita dari berbagai sumber dan membantu pembaca membuka konteks aslinya.",
  alternates: { canonical: "/tentang" },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen px-5 py-10 text-darinol-text sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <a
          href="/"
          className="text-sm font-semibold text-darinol-primary hover:underline"
        >
          Kembali ke radar Darinol
        </a>

        <article className="mt-8 rounded-3xl border border-darinol-border bg-darinol-surface/90 p-6 shadow-xl sm:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-darinol-primary">
            Tentang Darinol
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Radar tren, bukan redaksi berita
          </h1>
          <p className="mt-6 text-base leading-7 text-darinol-muted sm:text-lg">
            Darinol membantu pembaca memantau topik yang sedang ramai dengan
            mengumpulkan sinyal dari berbagai sumber berita dan sumber publik.
            Tujuannya adalah memudahkan penemuan topik dan sumber, bukan
            menggantikan laporan dari penerbit aslinya.
          </p>

          <section className="mt-10 border-t border-darinol-border pt-7">
            <h2 className="text-xl font-bold">Cara menggunakan Darinol</h2>
            <p className="mt-3 leading-7 text-darinol-muted">
              Gunakan radar untuk menemukan topik, lalu buka tautan sumber pada
              item yang ingin Anda baca. Daftar dan urutan topik dapat berubah
              mengikuti sinyal serta ketersediaan sumber yang dipantau.
            </p>
          </section>

          <section className="mt-8 border-t border-darinol-border pt-7">
            <h2 className="text-xl font-bold">Sumber dan konteks</h2>
            <p className="mt-3 leading-7 text-darinol-muted">
              Ringkasan di Darinol hanya memberi konteks singkat. Untuk isi
              lengkap, verifikasi, dan pembaruan terbaru, kunjungi sumber
              aslinya. Kemunculan sebuah topik di radar bukan pernyataan bahwa
              semua klaim terkait telah diverifikasi secara independen.
            </p>
          </section>

          <section className="mt-8 border-t border-darinol-border pt-7">
            <h2 className="text-xl font-bold">Ikuti Darinol</h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <a
                  href="https://www.instagram.com/darinol.online/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-darinol-primary hover:underline"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://www.tiktok.com/@darinol.online"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-darinol-primary hover:underline"
                >
                  TikTok
                </a>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </main>
  );
}
