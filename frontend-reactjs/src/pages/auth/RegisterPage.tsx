import { type FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowLeft, LuEye, LuEyeOff, LuLock, LuMail, LuUser } from "react-icons/lu";
import { Button } from "@/shared/components/ui/Button";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: Integrasikan dengan API auth register
  };

  return (
    <div className="bg-base-primary flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div>
          <Link
            to="/"
            className="text-ink-secondary hover:text-ink-primary inline-flex items-center gap-1.5 text-xs transition-colors"
          >
            <LuArrowLeft className="size-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <div className="border-line-strong bg-base-secondary rounded-sm border p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-ink-primary text-lg font-semibold">Buat Akun Baru</h1>
            <p className="text-ink-secondary mt-1 text-xs">Daftar untuk mulai menggunakan fitur akun.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-ink-primary block text-xs font-medium">
                Nama Lengkap
              </label>
              <div className="relative">
                <LuUser className="text-ink-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="border-line-strong bg-base-primary text-ink-primary placeholder:text-ink-secondary focus:border-ink-accent w-full rounded-sm border py-2 pr-3 pl-9 text-sm outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-ink-primary block text-xs font-medium">
                Email
              </label>
              <div className="relative">
                <LuMail className="text-ink-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="border-line-strong bg-base-primary text-ink-primary placeholder:text-ink-secondary focus:border-ink-accent w-full rounded-sm border py-2 pr-3 pl-9 text-sm outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-ink-primary block text-xs font-medium">
                Kata Sandi
              </label>
              <div className="relative">
                <LuLock className="text-ink-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="border-line-strong bg-base-primary text-ink-primary placeholder:text-ink-secondary focus:border-ink-accent w-full rounded-sm border py-2 pr-10 pl-9 text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="text-ink-secondary hover:text-ink-primary absolute top-1/2 right-3 -translate-y-1/2"
                >
                  {showPassword ? <LuEyeOff className="size-4" /> : <LuEye className="size-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full">
              Daftar
            </Button>
          </form>

          <p className="text-ink-secondary mt-5 text-center text-xs">
            Sudah punya akun?{" "}
            <Link to="/login" className="text-ink-accent font-medium hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
