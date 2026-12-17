import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ChevronDown, Mail, MessageCircle, Search, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button, buttonVariants } from "@/shared/components/ui/Button";
import { ENV } from "@/shared/config/env";

type FaqCategory = "Semua" | "Umum" | "Alat Gambar & PDF" | "Downloader" | "Privasi & Keamanan";
type HelpfulVote = "up" | "down";

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, "Semua">;
  question: string;
  answer: string;
}

interface FeedbackFormValues {
  type: "bug" | "feature";
  toolName: string;
  email: string;
  subject: string;
  description: string;
}

const CONTACT_EMAIL = "maddlab.dev@gmail.com";
const FAQ_CATEGORIES: FaqCategory[] = ["Semua", "Umum", "Alat Gambar & PDF", "Downloader", "Privasi & Keamanan"];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Umum",
    question: "Apakah semua alat di Saku Kit gratis digunakan?",
    answer:
      "Ya, seluruh alat konversi gambar, kompresi, PDF, dan utilitas kreator dapat digunakan secara gratis tanpa perlu membuat akun.",
  },
  {
    id: "faq-2",
    category: "Alat Gambar & PDF",
    question: "Mengapa proses kompresi atau hapus background terasa lambat?",
    answer:
      "Sebagian besar alat gambar dan PDF diproses langsung di browser Anda (client-side) menggunakan WebAssembly/WebGL. Kecepatan bergantung pada ukuran file dan spesifikasi perangkat Anda.",
  },
  {
    id: "faq-3",
    category: "Downloader",
    question: "Video gagal diunduh atau muncul pesan error, apa penyebabnya?",
    answer:
      "Pastikan tautan video bersifat publik (bukan akun privat/terbatas) dan format URL valid. Jika masih gagal, kemungkinan ada pembaruan dari platform sumber—silakan laporkan melalui formulir di halaman ini.",
  },
  {
    id: "faq-4",
    category: "Privasi & Keamanan",
    question: "Apakah file yang saya unggah disimpan di server?",
    answer:
      "Tidak. File yang diproses di browser tidak pernah meninggalkan perangkat Anda. Untuk fitur yang memerlukan server sementara, file otomatis dihapus segera setelah proses selesai.",
  },
  {
    id: "faq-5",
    category: "Alat Gambar & PDF",
    question: "Format gambar apa saja yang didukung untuk konversi?",
    answer:
      "Saat ini mendukung PNG, JPG/JPEG, WEBP, AVIF, dan SVG (untuk konversi ke raster) dengan dukungan pengaturan kualitas.",
  },
];

const REPORT_TYPES = [
  { value: "bug", label: "Lapor Bug" },
  { value: "feature", label: "Saran Fitur" },
] as const;

const FORM_COPY: Record<
  FeedbackFormValues["type"],
  {
    toolLabel: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    submitLabel: string;
  }
> = {
  bug: {
    toolLabel: "Alat yang Bermasalah",
    subjectLabel: "Ringkasan Kendala",
    subjectPlaceholder: "Contoh: Gagal kompres gambar format WEBP",
    descriptionLabel: "Langkah Kejadian & Error",
    descriptionPlaceholder: "Jelaskan langkah sebelum error terjadi dan pesan error yang muncul...",
    submitLabel: "Kirim Laporan Bug",
  },
  feature: {
    toolLabel: "Area / Alat Terkait",
    subjectLabel: "Judul Ide Fitur",
    subjectPlaceholder: "Contoh: Tambah fitur batch rename gambar",
    descriptionLabel: "Manfaat & Detail Fitur",
    descriptionPlaceholder: "Jelaskan fitur yang Anda harapkan dan bagaimana fitur ini membantu pekerjaan Anda...",
    submitLabel: "Kirim Saran Fitur",
  },
};

const INPUT_CLASS =
  "border-line-strong text-ink-primary placeholder:text-ink-secondary focus:border-ink-accent w-full rounded-md border bg-transparent px-3 py-2 text-xs focus:outline-none";

function HelpfulCtaBar({ vote, onVote }: { vote?: HelpfulVote; onVote: (value: HelpfulVote) => void }) {
  return (
    <div className="mt-4 flex w-full flex-wrap items-center justify-between gap-3 rounded-md border border-amber-200/80 bg-[#FAF3E6] px-4 py-2.5 dark:border-amber-900/40 dark:bg-amber-950/25">
      <span className="text-ink-primary text-xs font-medium">Apakah artikel ini membantu?</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Ya, artikel ini membantu"
          onClick={() => onVote("up")}
          className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
            vote === "up"
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "text-ink-primary dark:bg-background/60 border-amber-300/80 bg-white/80 hover:bg-white dark:border-amber-800/60"
          }`}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
          Ya
        </button>
        <button
          type="button"
          aria-label="Tidak, artikel ini belum membantu"
          onClick={() => onVote("down")}
          className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
            vote === "down"
              ? "border-red-600 bg-red-600 text-white"
              : "text-ink-primary dark:bg-background/60 border-amber-300/80 bg-white/80 hover:bg-white dark:border-amber-800/60"
          }`}
        >
          <ThumbsDown className="h-3.5 w-3.5" />
          Tidak
        </button>
      </div>
    </div>
  );
}

function FaqAccordionItem({
  item,
  isOpen,
  vote,
  onToggle,
  onVote,
}: {
  item: FaqItem;
  isOpen: boolean;
  vote?: HelpfulVote;
  onToggle: () => void;
  onVote: (value: HelpfulVote) => void;
}) {
  return (
    <div className="border-line-light hover:bg-base-secondary border-b px-2">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left"
      >
        <div className="flex flex-col gap-2">
          <span className="text-ink-accent text-xs font-semibold tracking-wide uppercase">{item.category}</span>
          <span className="text-ink-primary text-sm font-semibold">{item.question}</span>
        </div>
        <ChevronDown
          className={`text-ink-secondary h-4 w-4 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      {isOpen && (
        <div className="pb-4">
          <p className="text-ink-secondary text-xs leading-6 sm:text-sm sm:leading-6">{item.answer}</p>
          <HelpfulCtaBar vote={vote} onVote={onVote} />
        </div>
      )}
    </div>
  );
}

function FaqSection() {
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, HelpfulVote>>({});

  const filteredFaqs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory = selectedCategory === "Semua" || item.category === selectedCategory;
      const matchesQuery =
        !query || item.question.toLowerCase().includes(query) || item.answer.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const handleVote = (faqId: string, vote: HelpfulVote) => {
    setHelpfulVotes((prev) => ({ ...prev, [faqId]: vote }));
    toast.success(
      vote === "up" ? "Terima kasih atas penilaian Anda!" : "Terima kasih, kami akan perbaiki panduan ini.",
    );
  };

  return (
    <section aria-labelledby="faq-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-baseline gap-3">
          <span className="text-ink-accent text-xs font-semibold">01</span>
          <h2 id="faq-heading" className="text-ink-primary font-premier text-lg font-semibold">
            Panduan & FAQ Terstruktur
          </h2>
        </div>
        <div className="relative w-full sm:w-60">
          <Search className="text-ink-secondary pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari panduan..."
            aria-label="Cari pertanyaan FAQ"
            className="border-line-strong text-ink-primary placeholder:text-ink-secondary focus:border-ink-accent w-full rounded-md border bg-transparent py-1.5 pr-3 pl-8 text-xs focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Kategori FAQ">
        {FAQ_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <Button
              key={category}
              type="button"
              role="tab"
              variant={isActive ? "secondary" : "outline"}
              size="xs"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Button>
          );
        })}
      </div>

      <div className="border-line-strong mt-6 border-t">
        {filteredFaqs.length === 0 ? (
          <div className="border-line-light border-b py-8 text-center">
            <p className="text-ink-primary text-sm font-medium">Tidak ada panduan yang cocok</p>
            <p className="text-ink-secondary mt-1 text-xs">
              Coba kata kunci lain atau kirimkan pertanyaan melalui formulir di samping.
            </p>
          </div>
        ) : (
          filteredFaqs.map((item) => (
            <FaqAccordionItem
              key={item.id}
              item={item}
              isOpen={openFaqId === item.id}
              vote={helpfulVotes[item.id]}
              onToggle={() => setOpenFaqId(openFaqId === item.id ? null : item.id)}
              onVote={(vote) => handleVote(item.id, vote)}
            />
          ))
        )}
      </div>
    </section>
  );
}

function SupportMeSection() {
  return (
    <section aria-labelledby="support-heading">
      <div className="flex items-baseline gap-3">
        <span className="text-ink-accent text-xs font-semibold">02</span>
        <h2 id="support-heading" className="text-ink-primary font-premier text-lg font-semibold">
          Support Me
        </h2>
      </div>

      {/* Kotak rectangle CTA warna warning */}
      <div className="mt-5 flex flex-col justify-between gap-6 rounded-md border border-amber-300/80 bg-amber-50/90 p-5 sm:flex-row sm:items-center dark:border-amber-800/50 dark:bg-amber-950/30">
        {/* Kiri: About + Kontak Email & WhatsApp */}
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-ink-primary text-sm font-semibold">Dukung Pengembangan Saku Kit</p>
            <p className="text-ink-secondary mt-1 max-w-md text-xs leading-5">
              Seluruh alat di sini gratis dan berjalan langsung di browser. Dukungan Anda membantu menjaga layanan tetap
              aktif dan terus berkembang.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-ink-primary hover:text-ink-accent inline-flex items-center gap-1.5 font-medium transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>

        {/* Kanan: Logo Saweria */}
        <a
          href="https://saweria.co/AhmadJanuar"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Dukung melalui Saweria"
          className={`${buttonVariants({ variant: "default", size: "sm" })} shrink-0 self-start sm:self-center`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 fill-current">
            <path d="M12 2L14.8 8.2L21.5 9L16.5 13.6L17.9 20.2L12 16.8L6.1 20.2L7.5 13.6L2.5 9L9.2 8.2L12 2Z" />
          </svg>
          <span>Saweria</span>
        </a>
      </div>
    </section>
  );
}

function FeedbackFormSection() {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues>({
    defaultValues: {
      type: "bug",
      toolName: "Umum",
      email: "",
      subject: "",
      description: "",
    },
  });

  const reportType = watch("type");
  const activeCopy = FORM_COPY[reportType];

  const onSubmit = async (data: FeedbackFormValues) => {
    const { SERVICE_ID: serviceId, TEMPLATE_ID: templateId, PUBLIC_KEY: publicKey } = ENV.EMAILJS;

    if (!serviceId || !templateId || !publicKey) {
      toast.error("Konfigurasi EmailJS belum lengkap", {
        description: "Isi VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, dan VITE_EMAILJS_PUBLIC_KEY di .env.",
      });
      return;
    }

    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            report_type: data.type,
            tool_name: data.toolName,
            from_email: data.email || "Tidak dicantumkan",
            subject: data.subject,
            message: data.description,
            to_email: CONTACT_EMAIL,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal mengirim email melalui EmailJS");
      }

      toast.success("Laporan terkirim", {
        description: "Terima kasih! Masukan Anda telah dikirim ke tim kami.",
      });
      reset();
    } catch {
      toast.error("Gagal mengirim laporan", {
        description: "Periksa koneksi atau konfigurasi EmailJS Anda, lalu coba lagi.",
      });
    }
  };

  return (
    <aside
      aria-labelledby="feedback-heading"
      className="border-line-strong border-t pt-8 lg:sticky lg:top-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
    >
      <div className="flex items-baseline gap-3">
        <span className="text-ink-accent text-xs font-semibold">03</span>
        <h2 id="feedback-heading" className="text-ink-primary font-premier text-lg font-semibold">
          Laporan Bug & Masukan
        </h2>
      </div>
      <p className="text-ink-secondary mt-2 text-xs leading-5">
        Temukan kendala atau punya ide alat baru? Kirimkan langsung ke tim kami.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-4" noValidate>
        <div>
          <span className="text-ink-primary mb-1.5 block text-xs font-medium">Jenis Masukan</span>
          <div className="grid grid-cols-2 gap-2">
            {REPORT_TYPES.map((option) => {
              const active = reportType === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-center justify-center rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-line-strong bg-ink-accent text-base-primary"
                      : "border-line-light text-ink-secondary hover:border-line-strong hover:text-ink-primary"
                  }`}
                >
                  <input type="radio" value={option.value} {...register("type")} className="sr-only" />
                  {option.label}
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="toolName" className="text-ink-primary mb-1.5 block text-xs font-medium">
            {activeCopy.toolLabel}
          </label>
          <select id="toolName" {...register("toolName")} className={INPUT_CLASS}>
            <option value="Umum">Umum / Halaman Lainnya</option>
            <option value="Image Converter">Konversi Gambar</option>
            <option value="Image Compress">Kompres Gambar</option>
            <option value="Image Resizer">Ubah Ukuran Gambar</option>
            <option value="TikTok Downloader">TikTok Downloader</option>
            <option value="YouTube Downloader">YouTube Downloader</option>
            <option value="PDF Tools">Alat PDF</option>
          </select>
        </div>

        <div>
          <label htmlFor="email" className="text-ink-primary mb-1.5 block text-xs font-medium">
            Email <span className="text-ink-secondary font-normal">(opsional)</span>
          </label>
          <input
            id="email"
            type="email"
            placeholder="nama@email.com"
            {...register("email", {
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Format email tidak valid",
              },
            })}
            className={INPUT_CLASS}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="subject" className="text-ink-primary mb-1.5 block text-xs font-medium">
            {activeCopy.subjectLabel}
          </label>
          <input
            id="subject"
            type="text"
            placeholder={activeCopy.subjectPlaceholder}
            {...register("subject", {
              required: `${activeCopy.subjectLabel} wajib diisi`,
              minLength: { value: 5, message: "Minimal 5 karakter" },
            })}
            className={INPUT_CLASS}
          />
          {errors.subject && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.subject.message}</p>}
        </div>

        <div>
          <label htmlFor="description" className="text-ink-primary mb-1.5 block text-xs font-medium">
            {activeCopy.descriptionLabel}
          </label>
          <textarea
            id="description"
            rows={4}
            placeholder={activeCopy.descriptionPlaceholder}
            {...register("description", {
              required: `${activeCopy.descriptionLabel} wajib diisi`,
              minLength: { value: 15, message: "Minimal 15 karakter" },
            })}
            className={`${INPUT_CLASS} resize-y`}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.description.message}</p>
          )}
        </div>

        <button type="submit" disabled={isSubmitting} className={buttonVariants({ variant: "default", size: "sm" })}>
          {isSubmitting ? "Mengirim..." : activeCopy.submitLabel}
        </button>

        <p className="text-ink-secondary text-[11px]">Data laporan hanya digunakan untuk perbaikan layanan.</p>
      </form>
    </aside>
  );
}

export default function HelpFeedbackPage() {
  return (
    <section className="px-5 py-10 md:py-14">
      <div className="mx-auto w-full max-w-6xl">
        <header className="border-line-strong border-b pb-10">
          <p className="text-ink-accent text-xs font-semibold tracking-wide uppercase">Bantuan & Masukan</p>
          <h1 className="text-ink-primary mt-3 max-w-3xl text-4xl leading-[1.08] sm:text-5xl">
            Panduan cepat, kontak langsung, dan laporan kendala.
          </h1>
          <p className="text-ink-secondary mt-5 max-w-xl text-xs leading-6 sm:text-sm sm:leading-7">
            Temukan jawaban dari pertanyaan yang sering diajukan, hubungi kami melalui email atau WhatsApp, atau
            kirimkan laporan bug dan saran fitur.
          </p>
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(19rem,0.75fr)] lg:items-start lg:gap-20">
          <div className="flex flex-col gap-12">
            <FaqSection />
            <SupportMeSection />
          </div>
          <FeedbackFormSection />
        </div>
      </div>
    </section>
  );
}
