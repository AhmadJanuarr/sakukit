import { buttonVariants } from "@/shared/components/ui/Button";
import { LuArrowUpRight } from "react-icons/lu";
import { Link } from "react-router-dom";

const productPoints = [
  ["01", "Tools esensial", "Kompres dan konversi gambar, gabung PDF, serta unduh aset."],
  ["02", "Langsung bekerja", "Tidak perlu instalasi atau membuat akun untuk memulai."],
  ["03", "Tetap sederhana", "Satu tugas dalam satu waktu, dengan alur yang jelas."],
];

export default function HomePage() {
  return (
    <section className="flex items-center px-5 md:size-full">
      <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(19rem,0.75fr)] lg:items-end lg:gap-20">
        <div>
          <h1 className="text-ink-primary mt-7 max-w-3xl text-4xl leading-[1.08] sm:text-5xl">
            Tools praktis untuk pekerjaan digital yang harus segera selesai.
          </h1>
          <p className="text-ink-secondary mt-6 max-w-xl text-xs leading-6 sm:text-sm sm:leading-7">
            <Link to="/" className="text-ink-accent hover:text-action-hover cursor-pointer underline">
              Saku Kit
            </Link>{" "}
            menghadirkan utilitas penting dalam satu tempat. Pilih tool, selesaikan tugas, lalu lanjutkan pekerjaanmu.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/tools" className={buttonVariants({ variant: "default", size: "sm" })}>
              Lihat semua tools <LuArrowUpRight aria-hidden="true" />
            </Link>
            <Link to="/changelog" className={buttonVariants({ variant: "secondary", size: "sm" })}>
              Lihat pembaruan
            </Link>
          </div>
          <p className="text-ink-secondary mt-5 text-xs">Gratis digunakan · Tanpa akun · Berjalan di browser</p>
        </div>
        <div className="border-line-strong border-t lg:border-t-0 lg:border-l lg:pl-8">
          {productPoints.map(([number, title, description], index) => (
            <div key={number} className={index === 0 ? "py-6 lg:pt-0" : "border-line-light border-t py-6"}>
              <div className="flex gap-4">
                <span className="text-ink-accent pt-0.5 text-xs font-semibold">{number}</span>
                <div>
                  <h2 className="text-ink-primary font-premier text-sm font-semibold">{title}</h2>
                  <p className="text-ink-secondary mt-1.5 max-w-sm text-xs leading-5">{description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
