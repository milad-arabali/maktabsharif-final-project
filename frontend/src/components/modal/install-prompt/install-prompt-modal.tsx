import React, { useEffect, useState } from "react";
import logoImage from "@/assets/logo.png";

interface InstallPromptModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export const InstallPromptModal: React.FC<InstallPromptModalProps> = ({
  forceOpen,
  onClose,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isWindows, setIsWindows] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);


  useEffect(() => {
    if (typeof forceOpen === "boolean") {
      setIsOpen(forceOpen);
    }
  }, [forceOpen]);

  useEffect(() => {

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) return;

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    const isWinDevice = /windows|win32|win64/.test(userAgent);

    setIsIOS(isIosDevice);
    setIsWindows(isWinDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);


    const isDismissed = localStorage.getItem("pwa_prompt_dismissed");


    if (!isDismissed) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 2000);
      return () => clearTimeout(timer);
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        handleClose();
      }
      setDeferredPrompt(null);
    } else if (isWindows) {
      alert(
        "لطفاً از آیکون نصب در سمت راست نوار آدرس مرورگر (Install App) استفاده کنید.",
      );
    }
  };

  const handleClose = () => {
    setIsOpen(false);

    localStorage.setItem("pwa_prompt_dismissed", "true");
    window.dispatchEvent(new Event("pwa-prompt-closed"));
    if (onClose) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center">
      <div className="dark:border-dark-600 dark:bg-dark-750 w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 text-right shadow-2xl">

        <div className="dark:border-dark-600 flex items-center justify-between border-b border-gray-100 pb-3">
          <button
            onClick={handleClose}
            className="cursor-pointer p-1 text-xl font-bold text-gray-400 transition hover:text-gray-600 dark:hover:text-gray-200"
            aria-label="بستن"
          >
            ✕
          </button>
          <div className="flex items-center gap-3">
            <h3 className="dark:text-dark-50 text-lg font-bold text-gray-800">
              نصب نسخه وب‌اپلیکیشن
            </h3>
            <img
              src={logoImage}
              alt="لوگوی سامانه آزمون"
              className="dark:border-dark-600 h-10 w-10 rounded-xl border border-gray-100 object-contain shadow-sm"
            />
          </div>
        </div>


        <div className="dark:text-dark-200 my-4 text-sm leading-relaxed text-gray-600">
          {isIOS ? (
            <div className="space-y-3">
              <p className="dark:text-dark-50 font-medium text-gray-800">
                برای نصب و اجرای تمام‌صفحه روی آیفون:
              </p>
              <div className="dark:border-dark-600 dark:bg-dark-700 flex items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                  ۱
                </span>
                <span>
                  در نوار پایین مرورگر سافاری روی دکمه اشتراک‌گذاری{" "}
                  <strong>(Share)</strong> بزنید.
                </span>
              </div>
              <div className="dark:border-dark-600 dark:bg-dark-700 flex items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                  ۲
                </span>
                <span>
                  گزینه <strong>Add to Home Screen</strong> را انتخاب کنید.
                </span>
              </div>
            </div>
          ) : isWindows && !deferredPrompt ? (
            <div className="space-y-2">
              <p className="dark:text-dark-50 font-medium text-gray-800">
                نصب در ویندوز (Chrome / Edge):
              </p>
              <p>
                روی دکمه نصب زیر یا آیکون <strong>نصب (Install)</strong> در نوار
                آدرس کلیک کنید.
              </p>
            </div>
          ) : (
            <p>
              برای دسترسی سریع‌تر، عملکرد بهینه‌تر و تجربه کاربری بهتر، اپلیکیشن
              را روی سیستم یا گوشی خود نصب کنید.
            </p>
          )}
        </div>


        <div className="mt-5 flex gap-2">
          {!isIOS && (
            <button
              onClick={handleInstall}
              className="flex-1 cursor-pointer rounded-xl bg-teal-600 px-4 py-2.5 font-medium text-white shadow-md shadow-teal-600/20 transition hover:bg-teal-700"
            >
              نصب برنامه
            </button>
          )}
          <button
            onClick={handleClose}
            className="dark:bg-dark-600 dark:text-dark-100 dark:hover:bg-dark-500 flex-1 cursor-pointer rounded-xl bg-gray-100 px-4 py-2.5 font-medium text-gray-700 transition hover:bg-gray-200"
          >
            {isIOS ? "متوجه شدم" : "بعداً"}
          </button>
        </div>
      </div>
    </div>
  );
};
