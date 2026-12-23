import { ExclamationTriangleIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { t } = useTranslation();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-dark-border dark:bg-dark-card">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                variant === "danger"
                  ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"
                  : "bg-primary-50 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400"
              }`}
            >
              <ExclamationTriangleIcon className="size-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-dark-700"
          >
            <XMarkIcon className="size-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-gray-100 pt-4 dark:border-dark-border">
          <Button
            type="button"
            variant="outlined"
            onClick={onCancel}
            disabled={loading}
            className="h-9 px-4 text-xs"
          >
            {cancelLabel || t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="filled"
            color={variant === "danger" ? "error" : "primary"}
            onClick={onConfirm}
            disabled={loading}
            className="h-9 px-4 text-xs"
          >
            {loading ? t("common.loading") : confirmLabel || t("common.confirm")}
          </Button>
        </div>
      </div>
    </div>
  );
}
