import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { UserIcon, IdentificationIcon, LockClosedIcon, EnvelopeIcon, PhoneIcon } from "@heroicons/react/24/outline";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";

import { Button, Card, Input } from "@/components/ui";
import { Page } from "@/components/shared/Page";
import { ThemeToggle } from "@/components/template/ThemeToggle";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import logoImage from "@/assets/logo.png";
import { registerUser } from "@/services";

const registerSchema = yup.object().shape({
    firstName: yup.string().trim().max(50, "نام حداکثر ۵۰ کاراکتر می‌تواند باشد").required("نام الزامی است"),
    lastName: yup.string().trim().max(50, "نام خانوادگی حداکثر ۵۰ کاراکتر می‌تواند باشد").required("نام خانوادگی الزامی است"),
    nationalCode: yup
        .string()
        .trim()
        .matches(/^\d{10}$/, "کد ملی باید دقیقاً ۱۰ رقم عددی باشد")
        .required("کد ملی الزامی است"),
    username: yup
        .string()
        .trim()
        .min(3, "نام کاربری حداقل ۳ کاراکتر باشد")
        .max(50, "نام کاربری حداکثر ۵۰ کاراکتر باشد")
        .required("نام کاربری الزامی است"),
    password: yup.string().min(4, "رمز عبور باید حداقل ۴ کاراکتر باشد").required("رمز عبور الزامی است"),
    email: yup
        .string()
        .trim()
        .transform((v) => (v === "" ? undefined : v))
        .email("فرمت ایمیل نامعتبر است")
        .optional()
        .nullable(),
    phoneNumber: yup.string().optional().nullable(),
    role: yup.string().oneOf(["STUDENT", "TEACHER"], "نقش نامعتبر است").required("انتخاب نقش الزامی است"),
});

type RegisterFormValues = yup.InferType<typeof registerSchema>;

export default function Register() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [serverError, setServerError] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<RegisterFormValues>({
        mode: "all",
        resolver: yupResolver(registerSchema) as any,
        defaultValues: {
            role: "STUDENT",
        },
    });

    const onSubmit = async (data: RegisterFormValues) => {
        setServerError(null);
        setSuccessMsg(null);
        setLoading(true);
        try {
            const res = await registerUser({
                username: data.username,
                password: data.password,
                firstName: data.firstName,
                lastName: data.lastName,
                nationalCode: data.nationalCode,
                email: data.email || undefined,
                phoneNumber: data.phoneNumber || undefined,
                role: data.role as "STUDENT" | "TEACHER",
            });
            setSuccessMsg(res.message || "ثبت‌نام با موفقیت انجام شد! حساب شما پس از تأیید مدیر سامانه فعال خواهد شد.");
            setTimeout(() => {
                navigate("/login");
            }, 3000);
        } catch (err: any) {
            if (err?.fieldErrors) {
                Object.entries(err.fieldErrors).forEach(([field, msg]) => {
                    if (field in data) {
                        setError(field as keyof RegisterFormValues, { type: "server", message: String(msg) });
                    }
                });
            }
            setServerError(err?.response?.data?.message || err?.message || "خطا در ثبت‌نام. لطفاً اطلاعات را بررسی کنید.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Page title={t("auth.register.pageTitle")}>
            <main className="min-h-100vh relative grid w-full grow grid-cols-1 place-items-center py-8">
                <div className="absolute top-4 end-4 flex items-center gap-2">
                    <ThemeToggle />
                    <LanguageSelector />
                </div>
                <div className="w-full max-w-[32rem] p-4 sm:px-5">
                    <div className="text-center">
                        <img src={logoImage} alt="logo" className="mx-auto size-16" />
                        <div className="mt-4">
                            <h2 className="text-2xl font-semibold text-gray-800 dark:text-dark-100">
                                {t("auth.register.heading")}
                            </h2>
                            <p className="mt-1 text-sm text-gray-500 dark:text-dark-300">
                                {t("auth.register.subtitle")}
                            </p>
                        </div>
                    </div>

                    <Card className="mt-6 rounded-xl p-6 lg:p-8 shadow-sm">
                        {successMsg ? (
                            <div className="text-center py-6">
                                <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40">
                                    <svg className="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-800 dark:text-dark-100">
                                    {t("auth.register.successTitle")}
                                </h3>
                                <p className="mt-2 text-sm text-gray-600 dark:text-dark-300">
                                    {successMsg}
                                </p>
                                <div className="mt-6">
                                    <Link to="/login">
                                        <Button color="primary" className="w-full">
                                            {t("auth.register.goToLogin")}
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit(onSubmit)} autoComplete="off" className="space-y-4">

                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-200 mb-2">
                                        {t("auth.register.roleLabel")}
                                    </label>
                                    <div className="flex items-center gap-6">
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-dark-200 cursor-pointer">
                                            <input
                                                type="radio"
                                                value="STUDENT"
                                                {...register("role")}
                                                className="size-4 accent-primary-600 cursor-pointer"
                                            />
                                            <span>{t("auth.register.student")}</span>
                                        </label>
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-dark-200 cursor-pointer">
                                            <input
                                                type="radio"
                                                value="TEACHER"
                                                {...register("role")}
                                                className="size-4 accent-primary-600 cursor-pointer"
                                            />
                                            <span>{t("auth.register.teacher")}</span>
                                        </label>
                                    </div>
                                    {errors?.role?.message && (
                                        <p className="mt-1 text-xs text-red-500">{errors.role.message}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Input
                                        label={t("auth.register.firstName")}
                                        placeholder={t("auth.register.firstName")}
                                        prefix={<UserIcon className="size-5" />}
                                        {...register("firstName")}
                                        error={errors?.firstName?.message}
                                    />
                                    <Input
                                        label={t("auth.register.lastName")}
                                        placeholder={t("auth.register.lastName")}
                                        prefix={<UserIcon className="size-5" />}
                                        {...register("lastName")}
                                        error={errors?.lastName?.message}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Input
                                        label={t("auth.register.nationalCode")}
                                        placeholder={t("auth.register.nationalCodePlaceholder")}
                                        prefix={<IdentificationIcon className="size-5" />}
                                        {...register("nationalCode")}
                                        error={errors?.nationalCode?.message}
                                    />
                                    <Input
                                        label={t("auth.register.username")}
                                        placeholder={t("auth.register.usernamePlaceholder")}
                                        prefix={<UserIcon className="size-5" />}
                                        {...register("username")}
                                        error={errors?.username?.message}
                                    />
                                </div>

                                <Input
                                    label={t("auth.register.password")}
                                    type="password"
                                    placeholder={t("auth.register.passwordPlaceholder")}
                                    prefix={<LockClosedIcon className="size-5" />}
                                    {...register("password")}
                                    error={errors?.password?.message}
                                />

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Input
                                        label={t("auth.register.email")}
                                        placeholder="example@mail.com"
                                        prefix={<EnvelopeIcon className="size-5" />}
                                        {...register("email")}
                                        error={errors?.email?.message}
                                    />
                                    <Input
                                        label={t("auth.register.phoneNumber")}
                                        placeholder="0912..."
                                        prefix={<PhoneIcon className="size-5" />}
                                        {...register("phoneNumber")}
                                        error={errors?.phoneNumber?.message}
                                    />
                                </div>

                                {serverError && (
                                    <div className="rounded-lg bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">
                                        {serverError}
                                    </div>
                                )}

                                <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-lg border border-amber-200 dark:border-amber-900/40">
                                    {t("auth.register.notice")}
                                </div>

                                <Button type="submit" className="w-full mt-2" color="primary" disabled={loading}>
                                    {loading ? t("auth.register.submitting") : t("auth.register.submit")}
                                </Button>

                                <div className="text-center pt-2">
                                    <span className="text-xs text-gray-500 dark:text-dark-300">
                                        {t("auth.register.haveAccount")}{" "}
                                    </span>
                                    <Link to="/login" className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400">
                                        {t("auth.register.loginLink")}
                                    </Link>
                                </div>
                            </form>
                        )}
                    </Card>
                </div>
            </main>
        </Page>
    );
}
