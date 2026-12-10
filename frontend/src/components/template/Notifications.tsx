// Import Dependencies
import {
    Popover,
    PopoverButton,
    PopoverPanel,
    Transition,
} from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Button } from "@/components/ui";
import AlarmIcon from "@/assets/dualicons/alarm.svg?react";
import GirlEmptyBox from "@/assets/illustrations/girl-empty-box.svg?react";

export function Notifications() {
    const [notifications] = useState<any[]>([]);

    return (
        <Popover className="relative">
            <PopoverButton
                as={Button}
                variant="flat"
                isIcon
                className="relative size-9 rounded-full"
            >
                <AlarmIcon className="size-6 text-gray-600 dark:text-gray-300" />
            </PopoverButton>

            <Transition
                enter="transition ease-out duration-200"
                enterFrom="opacity-0 translate-y-1"
                enterTo="opacity-100 translate-y-0"
                leave="transition ease-in duration-150"
                leaveFrom="opacity-100 translate-y-0"
                leaveTo="opacity-0 translate-y-1"
            >
                <PopoverPanel className="absolute left-0 z-50 mt-2 w-80 rounded-xl bg-white p-4 shadow-xl ring-1 ring-black/5 dark:bg-dark-card dark:ring-white/10 sm:w-96">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-dark-border">
                        <h3 className="font-semibold text-gray-800 dark:text-gray-100">اعلان‌ها</h3>
                    </div>

                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <GirlEmptyBox className="size-28" />
                            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                                اعلانی وجود ندارد
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100 dark:divide-dark-border">
                            {notifications.map((item) => (
                                <div key={item.id} className="py-2">
                                    <p className="text-sm font-medium">{item.title}</p>
                                    <p className="text-xs text-gray-500">{item.description}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </PopoverPanel>
            </Transition>
        </Popover>
    );
}
