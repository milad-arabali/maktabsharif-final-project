import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";

interface PaginationProps {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
  onSizeChange: (newSize: number) => void;
  pageSizeOptions?: number[];
}

export function Pagination({
  page,
  size,
  totalElements,
  totalPages,
  onPageChange,
  onSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
}: PaginationProps) {
  const { t } = useTranslation();
  const safeTotalPages = Math.max(totalPages, 1);
  const startItem = totalElements === 0 ? 0 : page * size + 1;
  const endItem = Math.min((page + 1) * size, totalElements);

  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(0, page - Math.floor(maxButtons / 2));
    let end = Math.min(safeTotalPages - 1, start + maxButtons - 1);
    if (end - start + 1 < maxButtons) {
      start = Math.max(0, end - maxButtons + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 text-xs dark:border-dark-border dark:bg-dark-card sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3 text-gray-600 dark:text-gray-300">
        <span>
          {t("common.pagination.showing")}{" "}
          <strong className="font-bold text-gray-900 dark:text-gray-100">{startItem}</strong>{" "}
          {t("common.pagination.to")}{" "}
          <strong className="font-bold text-gray-900 dark:text-gray-100">{endItem}</strong>{" "}
          {t("common.pagination.of")}{" "}
          <strong className="font-bold text-gray-900 dark:text-gray-100">{totalElements}</strong>{" "}
          {t("common.pagination.items")}
        </span>

        <div className="flex items-center gap-1.5">
          <span className="text-gray-500 dark:text-gray-400">{t("common.pagination.perPage")}</span>
          <select
            value={size}
            onChange={(e) => {
              onSizeChange(Number(e.target.value));
            }}
            className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-700 focus:border-primary-500 focus:outline-hidden dark:border-dark-border dark:bg-dark-sidebar dark:text-gray-200"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-dark-border dark:text-gray-300 dark:hover:bg-dark-sidebar"
          title={t("common.pagination.prev")}
        >
          <ChevronRightIcon className="size-4 ltr:rotate-180" />
        </button>

        {getPageNumbers().map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`inline-flex size-8 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
              p === page
                ? "bg-primary-600 text-white shadow-xs"
                : "border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-dark-border dark:text-gray-300 dark:hover:bg-dark-sidebar"
            }`}
          >
            {p + 1}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= safeTotalPages - 1 || totalElements === 0}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-dark-border dark:text-gray-300 dark:hover:bg-dark-sidebar"
          title={t("common.pagination.next")}
        >
          <ChevronLeftIcon className="size-4 ltr:rotate-180" />
        </button>
      </div>
    </div>
  );
}
