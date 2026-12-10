// Import Dependencies
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Fragment } from "react";
import { XMarkIcon, ArrowDownTrayIcon } from "@heroicons/react/24/outline";

// Local Imports
import { Button } from "@/components/ui";

// ----------------------------------------------------------------------

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
  caption?: string;
}

export function ImageModal({
  isOpen,
  onClose,
  imageUrl,
  caption,
}: ImageModalProps) {
  if (!imageUrl) return null;

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-150" onClose={onClose}>
        {/* پس‌زمینه تیره و تار */}
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <DialogPanel className="bg-dark-900/90 relative flex max-h-[90vh] max-w-[90vw] flex-col items-center justify-center overflow-hidden rounded-2xl p-2 shadow-2xl transition-all">
                {/* نوار اکشن‌های بالای تصویر */}
                <div className="absolute top-4 z-10 flex gap-2 ltr:right-4 rtl:left-4">
                  <a
                    href={imageUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="flex size-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/80"
                    title="دانلود تصویر"
                  >
                    <ArrowDownTrayIcon className="size-5" />
                  </a>
                  <Button
                    onClick={onClose}
                    variant="flat"
                    isIcon
                    className="size-9 rounded-full bg-black/50 text-white backdrop-blur-md hover:bg-black/80"
                    title="بستن"
                  >
                    <XMarkIcon className="size-5" />
                  </Button>
                </div>

                {/* تصویر با اندازه کامل */}
                <img
                  src={imageUrl}
                  alt={caption || "تصویر چت"}
                  className="max-h-[80vh] w-auto max-w-full rounded-xl object-contain select-none"
                />

                {caption && (
                  <p className="mt-3 text-center text-sm font-medium text-white/90">
                    {caption}
                  </p>
                )}
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
