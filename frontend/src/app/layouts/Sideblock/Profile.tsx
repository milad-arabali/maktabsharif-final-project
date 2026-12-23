import React from "react";
import {Popover, PopoverButton, PopoverPanel, Transition,} from "@headlessui/react";
import {ArrowLeftStartOnRectangleIcon} from "@heroicons/react/24/outline";
import {TbUser} from "react-icons/tb";
import {Link} from "react-router";
import {useTranslation} from "react-i18next";

import {Avatar, AvatarDot, type AvatarProps, Button} from "@/components/ui";
import {useAuthContext} from "@/app/contexts/auth/context.ts";
import {getRoleLabel} from "@/utils/role-translator";

interface LinkItem {
    id: string;
    title: string;
    description: string;
    to: string;
    Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    color: AvatarProps["initialColor"];
}

const links: LinkItem[] = [
    {
        id: "1",
        title: "پروفایل",
        description: "مشاهده اطلاعات کاربری و تغییر رمز عبور",
        to: "/settings/general",
        Icon: TbUser,
        color: "warning",
    },
];

export function Profile() {
    const {t} = useTranslation();
    const {logout, user} = useAuthContext();
    const fullName = user ? `${user.firstName} ${user.lastName}` : t("common.appName");
    const roleLabel = user?.role ? getRoleLabel(user.role) : "";
    const translatedLinks = links.map((link) => ({
        ...link,
        title: t("common.profile"),
        description: t("settings.profileSubtitle"),
    }));

    const avatarUrl = user?.profileImageUrl || "/images/avatar/avatar-12.jpg";

    return (
        <Popover className="relative flex">
            <PopoverButton
                as={Avatar}
                size={9}
                role="button"
                src={avatarUrl}
                indicator={
                    <AvatarDot
                        color="success"
                        className="-m-0.5 size-3 ltr:right-0 rtl:left-0"
                    />
                }
                className="cursor-pointer"
            />
            <Transition
                enter="duration-200 ease-out"
                enterFrom="translate-y-2 opacity-0"
                enterTo="translate-y-0 opacity-100"
                leave="duration-200 ease-out"
                leaveFrom="translate-y-0 opacity-100"
                leaveTo="translate-y-2 opacity-0"
            >
                <PopoverPanel
                    anchor={{to: "bottom end", gap: 12}}
                    className="border-gray-150 shadow-soft dark:border-dark-600 dark:bg-dark-700 z-70 flex w-72 flex-col rounded-lg border bg-white transition dark:shadow-none"
                >
                    {({close}: { close: () => void }) => (
                        <>
                            <div
                                className="dark:bg-dark-800 flex items-center gap-4 rounded-t-lg bg-gray-100 px-4 py-5">
                                <Avatar size={14} src={avatarUrl}/>
                                <div>
                                    <Link
                                        className="hover:text-primary-600 focus:text-primary-600 dark:text-dark-100 dark:hover:text-primary-400 dark:focus:text-primary-400 text-base font-medium text-gray-700"
                                        to="/settings/general"
                                        onClick={close}
                                    >
                                        {fullName}
                                    </Link>

                                    <p className="dark:text-dark-300 mt-0.5 text-xs text-gray-400">
                                        {roleLabel}
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col pt-2 pb-5">
                                {translatedLinks.map((link) => (
                                    <Link
                                        key={link.id}
                                        to={link.to}
                                        onClick={close}
                                        className="group dark:hover:bg-dark-600 dark:focus:bg-dark-600 flex items-center gap-3 px-4 py-2 tracking-wide outline-hidden transition-all hover:bg-gray-100 focus:bg-gray-100"
                                    >
                                        <Avatar
                                            size={8}
                                            initialColor={link.color}
                                            classNames={{display: "rounded-lg"}}
                                        >
                                            <link.Icon className="size-4.5"/>
                                        </Avatar>
                                        <div className="min-w-0 flex-1">
                                            <h2 className="group-hover:text-primary-600 group-focus:text-primary-600 dark:text-dark-100 dark:group-hover:text-primary-400 dark:group-focus:text-primary-400 font-medium text-gray-800 transition-colors">
                                                {link.title}
                                            </h2>
                                            <div className="dark:text-dark-300 mt-0.5 text-xs leading-relaxed text-gray-400">
                                                {link.description}
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                                <div className="px-4 pt-4">
                                    <Button onClick={() => logout()} className="w-full gap-2">
                                        <ArrowLeftStartOnRectangleIcon className="size-4.5"/>
                                        <span>{t("common.logout")}</span>
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </PopoverPanel>
            </Transition>
        </Popover>
    );
}
