import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import {
  CameraIcon,
  EnvelopeIcon,
  IdentificationIcon,
  LockClosedIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { Avatar, Button, Card, Input } from "@/components/ui";
import { useAuthContext } from "@/app/contexts/auth/context";
import { getRoleLabel } from "@/utils/role-translator";
import { changePassword, updateProfile, uploadProfileAvatar } from "@/services/auth.service";
import { toast } from "sonner";

const profileSchema = yup.object().shape({
  firstName: yup.string().trim().max(50, "نام حداکثر ۵۰ کاراکتر می‌تواند باشد").required("نام نمی‌تواند خالی باشد"),
  lastName: yup.string().trim().max(50, "نام خانوادگی حداکثر ۵۰ کاراکتر می‌تواند باشد").required("نام خانوادگی نمی‌تواند خالی باشد"),
  email: yup
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .email("فرمت ایمیل نامعتبر است")
    .optional()
    .default(""),
});

const passwordSchema = yup.object().shape({
  currentPassword: yup.string().required("رمز عبور فعلی الزامی است"),
  newPassword: yup.string().min(4, "رمز عبور جدید باید حداقل ۴ کاراکتر باشد").required("رمز عبور جدید الزامی است"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("newPassword")], "رمز عبور جدید و تکرار آن مطابقت ندارند")
    .required("تکرار رمز عبور جدید الزامی است"),
});

type ProfileFormValues = yup.InferType<typeof profileSchema>;
type PasswordFormValues = yup.InferType<typeof passwordSchema>;

export default function General() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuthContext();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: savingProfile },
  } = useForm<ProfileFormValues>({
    mode: "all",
    resolver: yupResolver(profileSchema) as any,
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: savingPassword },
  } = useForm<PasswordFormValues>({
    mode: "all",
    resolver: yupResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (user) {
      resetProfile({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
      });
    }
  }, [user, resetProfile]);

  const handleProfileSave = async (data: ProfileFormValues) => {
    setProfileError(null);
    setProfileSuccess(null);

    try {
      const updated = await updateProfile({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || undefined,
      });
      updateUser(updated);
      setProfileSuccess("اطلاعات پروفایل با موفقیت بروزرسانی شد.");
    } catch (err: any) {
      setProfileError(err?.message || "خطا در بروزرسانی پروفایل");
    }
  };

  const handlePasswordChange = async (data: PasswordFormValues) => {
    setPasswordError(null);
    setPasswordSuccess(null);

    try {
      const msg = await changePassword(data.currentPassword, data.newPassword);
      setPasswordSuccess(msg);
      resetPassword();
    } catch (err: any) {
      setPasswordError(err?.message || "خطا در تغییر رمز عبور");
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const updated = await uploadProfileAvatar(file);
      updateUser(updated);
      toast.success("تصویر پروفایل با موفقیت آپلود و ذخیره شد.");
    } catch (err: any) {
      toast.error(err?.message || "خطا در آپلود تصویر پروفایل");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <Page title={t("settings.profileTitle")}>
      <div className="transition-content px-(--margin-x) pb-10 pt-5">
        <div className="mx-auto max-w-4xl space-y-6">
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
              {t("settings.profileTitle")}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t("settings.profileSubtitle")}
            </p>
          </div>

          <Card className="rounded-xl border border-gray-200 p-6 shadow-xs dark:border-dark-600 dark:bg-dark-700">
            <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-dark-600">
              <div className="flex items-center gap-4">
                <Avatar
                  size={16}
                  src={user?.profileImageUrl || "/images/avatar/avatar-12.jpg"}
                  alt={user?.username || "Avatar"}
                />
                <div>
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
                    تصویر پروفایل
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                    فرمت‌های مجاز: JPG، PNG، WEBP، GIF (حداکثر ۵ مگابایت)
                  </p>
                </div>
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outlined"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 text-xs"
                >
                  <CameraIcon className="size-4" />
                  {uploadingAvatar ? "در حال آپلود..." : "تغییر و آپلود تصویر"}
                </Button>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit(handleProfileSave)} className="space-y-5">
              <div>
                <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
                  {t("settings.personalInfo")}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {t("settings.personalInfoDesc")}
                </p>
              </div>

              {profileError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                  {profileError}
                </div>
              )}

              {profileSuccess && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {profileSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&_.prefix]:pointer-events-none">
                <Input
                  label={t("auth.register.firstName")}
                  {...registerProfile("firstName")}
                  error={profileErrors.firstName?.message}
                  className="rounded-xl"
                  prefix={<UserIcon className="size-4.5" />}
                />
                <Input
                  label={t("auth.register.lastName")}
                  {...registerProfile("lastName")}
                  error={profileErrors.lastName?.message}
                  className="rounded-xl"
                  prefix={<UserIcon className="size-4.5" />}
                />
                <Input
                  label={t("admin.admins.email")}
                  type="email"
                  placeholder="example@mail.com"
                  {...registerProfile("email")}
                  error={profileErrors.email?.message}
                  className="rounded-xl"
                  prefix={<EnvelopeIcon className="size-4.5" />}
                />
                <Input
                  label={t("auth.register.username")}
                  value={user?.username || ""}
                  readOnly
                  className="rounded-xl bg-gray-50 dark:bg-dark-800"
                  prefix={<UserIcon className="size-4.5" />}
                />
                <Input
                  label={t("auth.register.nationalCode")}
                  value={user?.nationalCode || ""}
                  readOnly
                  className="rounded-xl bg-gray-50 dark:bg-dark-800"
                  prefix={<IdentificationIcon className="size-4.5" />}
                />
                <Input
                  label={t("auth.register.roleLabel")}
                  value={user?.role ? getRoleLabel(user.role) : ""}
                  readOnly
                  className="rounded-xl bg-gray-50 dark:bg-dark-800"
                  prefix={<UserIcon className="size-4.5" />}
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" color="primary" disabled={savingProfile}>
                  {savingProfile ? t("common.saving") : t("settings.saveProfile")}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="rounded-xl border border-gray-200 p-6 shadow-xs dark:border-dark-600 dark:bg-dark-700">
            <form onSubmit={handlePasswordSubmit(handlePasswordChange)} className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
                  {t("settings.passwordTitle")}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {t("settings.passwordDesc")}
                </p>
              </div>

              {passwordError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {passwordSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 [&_.prefix]:pointer-events-none">
                <Input
                  label={t("settings.currentPassword")}
                  type="password"
                  placeholder="********"
                  {...registerPassword("currentPassword")}
                  error={passwordErrors.currentPassword?.message}
                  prefix={<LockClosedIcon className="size-4.5" />}
                  className="rounded-xl"
                />
                <Input
                  label={t("settings.newPassword")}
                  type="password"
                  placeholder={t("auth.register.passwordPlaceholder")}
                  {...registerPassword("newPassword")}
                  error={passwordErrors.newPassword?.message}
                  prefix={<LockClosedIcon className="size-4.5" />}
                  className="rounded-xl"
                />
                <Input
                  label={t("settings.confirmPassword")}
                  type="password"
                  placeholder="********"
                  {...registerPassword("confirmPassword")}
                  error={passwordErrors.confirmPassword?.message}
                  prefix={<LockClosedIcon className="size-4.5" />}
                  className="rounded-xl"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" color="primary" disabled={savingPassword}>
                  {savingPassword ? t("common.saving") : t("settings.changePasswordBtn")}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </Page>
  );
}
