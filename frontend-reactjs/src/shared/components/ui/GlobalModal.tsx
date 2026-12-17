import { useModalStore } from "@/shared/stores/useModalStore";
import { useEffect, useRef } from "react";
import { Button } from "./Button";

export const GlobalModal = () => {
  const { isOpen, title, content, closeModal } = useModalStore();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      dialog.close();
    }
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <dialog
      ref={dialogRef}
      onClose={closeModal}
      className="fixed inset-0 z-50 m-auto w-full max-w-lg bg-transparent p-2 transition-all backdrop:bg-black/30"
    >
      <div className="bg-base-secondary border-line-strong rounded-sm border p-2 lg:p-6">
        <div className="flex flex-col gap-4">
          <div className="border-line-light flex items-center justify-between border-b pb-3">
            <h3 className="font-heading text-lg lg:text-xl">{title}</h3>
            <Button type="button" variant="destructive" size="icon" onClick={closeModal} aria-label="Tutup dialog">
              ✕
            </Button>
          </div>
          <div>{content}</div>
        </div>
      </div>
    </dialog>
  );
};
