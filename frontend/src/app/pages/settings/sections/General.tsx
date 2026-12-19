import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  EnvelopeIcon,
  IdentificationIcon,
  LockClosedIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { Button, Card, Input } from "@/components/ui";
import { useAuthContext } from "@/app/contexts/auth/context";
import { getRoleLabel } from "@/utils/role-translator";
import { changePassword, updateProfile } from "@/services/auth.service";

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
  const { user } = useAuthContext();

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
      await updateProfile({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || undefined,
      });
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

  return (
    <Page title="پروفایل کاربری">
      <div className="transition-content px-(--margin-x) pb-10 pt-5">
        <div className="mx-auto max-w-4xl space-y-6">
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
              پروفایل کاربری
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              مشاهده و ویرایش مشخصات حساب کاربری و تغییر رمز عبور
            </p>
          </div>

          <Card className="rounded-xl border border-gray-200 p-6 shadow-xs dark:border-dark-border dark:bg-dark-card">
            <form onSubmit={handleProfileSubmit(handleProfileSave)} className="space-y-5">
              <div>
                <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
                  مشخصات فردی
                </h2>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  می‌توانید نام، نام خانوادگی و ایمیل خود را ویرایش و ذخیره کنید.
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
                  label="نام"
                  {...registerProfile("firstName")}
                  error={profileErrors.firstName?.message}
                  className="rounded-xl"
                  prefix={<UserIcon className="size-4.5" />}
                />
                <Input
                  label="نام خانوادگی"
                  {...registerProfile("lastName")}
                  error={profileErrors.lastName?.message}
                  className="rounded-xl"
                  prefix={<UserIcon className="size-4.5" />}
                />
                <Input
                  label="ایمیل"
                  type="email"
                  placeholder="example@mail.com"
                  {...registerProfile("email")}
                  error={profileErrors.email?.message}
                  className="rounded-xl"
                  prefix={<EnvelopeIcon className="size-4.5" />}
                />
                <Input
                  label="نام کاربری"
                  value={user?.username || ""}
                  readOnly
                  className="rounded-xl bg-gray-50 dark:bg-dark-800"
                  prefix={<UserIcon className="size-4.5" />}
                />
                <Input
                  label="کد ملی"
                  value={user?.nationalCode || ""}
                  readOnly
                  className="rounded-xl bg-gray-50 dark:bg-dark-800"
                  prefix={<IdentificationIcon className="size-4.5" />}
                />
                <Input
                  label="نقش کاربری"
                  value={user?.role ? getRoleLabel(user.role) : ""}
                  readOnly
                  className="rounded-xl bg-gray-50 dark:bg-dark-800"
                  prefix={<UserIcon className="size-4.5" />}
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" color="primary" disabled={savingProfile}>
                  {savingProfile ? "در حال ذخیره..." : "ذخیره اطلاعات پروفایل"}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="rounded-xl border border-gray-200 p-6 shadow-xs dark:border-dark-border dark:bg-dark-card">
            <form onSubmit={handlePasswordSubmit(handlePasswordChange)} className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
                  تغییر رمز عبور
                </h2>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  برای تغییر رمز عبور، رمز فعلی و رمز جدید خود را وارد نمایید.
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
                  label="رمز عبور فعلی"
                  type="password"
                  placeholder="********"
                  {...registerPassword("currentPassword")}
                  error={passwordErrors.currentPassword?.message}
                  prefix={<LockClosedIcon className="size-4.5" />}
                  className="rounded-xl"
                />
                <Input
                  label="رمز عبور جدید"
                  type="password"
                  placeholder="حداقل ۴ کاراکتر"
                  {...registerPassword("newPassword")}
                  error={passwordErrors.newPassword?.message}
                  prefix={<LockClosedIcon className="size-4.5" />}
                  className="rounded-xl"
                />
                <Input
                  label="تکرار رمز عبور جدید"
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
                  {savingPassword ? "در حال ثبت..." : "تغییر رمز عبور"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </Page>
  );
}
