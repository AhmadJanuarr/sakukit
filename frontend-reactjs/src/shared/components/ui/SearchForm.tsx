import { Button } from "@/shared/components/ui/Button";
import { FormValues } from "@/shared/hooks/useMediaDownloader";
import { BaseSyntheticEvent } from "react";
import { FieldErrors, UseFormRegister } from "react-hook-form";

interface SearchFormProps {
  errors: FieldErrors<FormValues>;
  isSubmitting: boolean;
  isDownloading?: boolean;
  placeholder?: string;
  register: UseFormRegister<FormValues>;
  onSubmit: (e?: BaseSyntheticEvent) => Promise<void>;
}
export const SearchForm = ({
  errors,
  isSubmitting,
  isDownloading,
  placeholder,
  onSubmit,
  register,
}: SearchFormProps) => {
  const isFormDisabled = isSubmitting || isDownloading;
  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:h-12 sm:w-full sm:flex-row">
        <input
          type="text"
          placeholder={placeholder}
          className={`border-line-strong shadow-card bg-base-secondary text-ink-primary placeholder:text-ink-secondary focus-visible:outline-ink-accent font-heading h-12 w-full min-w-0 rounded-xl border px-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-auto ${
            isFormDisabled ? "cursor-not-allowed opacity-60" : ""
          }`}
          disabled={isFormDisabled}
          {...register("inputURL")}
        />
        <Button
          variant="default"
          type="submit"
          className="h-12 w-full sm:h-full sm:w-auto sm:px-6"
          disabled={isFormDisabled}
        >
          {isSubmitting ? "Memproses..." : "Mulai Sekarang"}
        </Button>
      </form>
      {errors.inputURL && <p className="text-sm text-red-500 sm:text-lg">{errors.inputURL.message}</p>}
    </>
  );
};
