import { useEffect, useRef, useState } from "react";
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import {
  PERSIAN_MONTHS,
  PERSIAN_WEEKDAYS,
  getJalaliFirstWeekday,
  getJalaliMonthDays,
  isoToJalaliParts,
  jalaliToIso,
  toJalaliDisplay,
} from "@/utils/jalali";

interface JalaliDatePickerProps {
  label?: string;
  value: string;
  onChange: (isoDate: string) => void;
  required?: boolean;
  placeholder?: string;
}

export function JalaliDatePicker({
  label,
  value,
  onChange,
  required,
  placeholder = "انتخاب تاریخ شمسی",
}: JalaliDatePickerProps) {
  const [open, setOpen] = useState(false);
  const initial = isoToJalaliParts(value);
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      const parts = isoToJalaliParts(value);
      setViewYear(parts.year);
      setViewMonth(parts.month);
    }
  }, [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const daysInMonth = getJalaliMonthDays(viewYear, viewMonth);
  const firstWeekday = getJalaliFirstWeekday(viewYear, viewMonth);
  const selectedParts = value ? isoToJalaliParts(value) : null;

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    const iso = jalaliToIso(viewYear, viewMonth, day);
    onChange(iso);
    setOpen(false);
  };

  const handleToday = () => {
    const today = isoToJalaliParts(null);
    setViewYear(today.year);
    setViewMonth(today.month);
    onChange(jalaliToIso(today.year, today.month, today.day));
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {label && (
        <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="mt-1 flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-800 hover:border-primary-400 focus:border-primary-500 focus:outline-hidden dark:border-dark-border dark:bg-dark-sidebar dark:text-gray-200"
      >
        <span className={value ? "font-medium" : "text-gray-400"}>
          {value ? toJalaliDisplay(value) : placeholder}
        </span>
        <CalendarIcon className="size-4 text-gray-400" />
      </button>

      {required && (
        <input
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={() => {}}
          required
          className="pointer-events-none absolute bottom-0 right-1/2 h-0 w-0 opacity-0"
        />
      )}

      {open && (
        <div className="absolute right-0 z-50 mt-1.5 w-72 rounded-xl border border-gray-200 bg-white p-3.5 shadow-lg dark:border-dark-border dark:bg-dark-card">
          <div className="flex items-center justify-between pb-2.5 border-b border-gray-100 dark:border-dark-border">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-dark-700"
              title="ماه قبل"
            >
              <ChevronRightIcon className="size-4" />
            </button>

            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800 dark:text-gray-100">
              <span>{PERSIAN_MONTHS[viewMonth - 1]}</span>
              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="rounded border border-gray-200 bg-transparent px-1 py-0.5 text-xs font-bold dark:border-dark-border"
              >
                {Array.from({ length: 15 }, (_, idx) => viewYear - 5 + idx).map((yr) => (
                  <option key={yr} value={yr} className="dark:bg-dark-card">
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-dark-700"
              title="ماه بعد"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-gray-400">
            {PERSIAN_WEEKDAYS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const isSelected =
                selectedParts &&
                selectedParts.year === viewYear &&
                selectedParts.month === viewMonth &&
                selectedParts.day === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={`flex h-8 w-full items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                    isSelected
                      ? "bg-primary-600 font-bold text-white"
                      : "text-gray-700 hover:bg-primary-50 hover:text-primary-700 dark:text-gray-200 dark:hover:bg-primary-950/40"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex justify-between border-t border-gray-100 pt-2 dark:border-dark-border">
            <button
              type="button"
              onClick={handleToday}
              className="text-[11px] font-semibold text-primary-600 hover:underline dark:text-primary-400"
            >
              امروز
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[11px] text-gray-400 hover:text-gray-600"
            >
              بستن
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
