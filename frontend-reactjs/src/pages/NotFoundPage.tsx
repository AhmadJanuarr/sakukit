import { buttonVariants } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";
import { LuArrowLeft } from "react-icons/lu";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="bg-base-primary relative grid h-screen place-items-center overflow-hidden px-5 py-12 sm:px-8">
      <div className="pointer-events-none absolute inset-5 sm:inset-8" aria-hidden="true" />
      <section className="relative w-full max-w-4xl">
        <div className="border-line-strong grid border-y py-8 sm:grid-cols-[minmax(10rem,0.65fr)_1fr] sm:py-12">
          <div className="border-line-strong border-b pb-8 sm:border-r sm:border-b-0 sm:pr-10 sm:pb-0">
            <p className="text-ink-danger font-mono text-xs tracking-[0.18em]">ERROR / 404</p>
            <p className="text-ink-primary font-heading mt-5 text-7xl leading-none sm:text-8xl">404</p>
          </div>
          <div className="pt-8 sm:pt-0 sm:pl-10">
            <h1 className="text-ink-primary font-heading text-3xl leading-[1.1] sm:text-4xl">
              Halaman tidak ditemukan.
            </h1>
            <p className="text-ink-secondary mt-4 max-w-md text-sm leading-6 sm:text-base">
              Periksa kembali alamatnya, atau kembali ke halaman utama.
            </p>
            <Link to="/" className={cn(buttonVariants({ variant: "default", size: "lg" }), "mt-8 w-full sm:w-auto")}>
              <LuArrowLeft aria-hidden="true" />
              Kembali ke beranda
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
