import { useEffect, useState } from "react";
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

export default function General() {
  const { user } = useAuthContext();

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    if (!firstName.trim() || !lastName.trim()) {
      setProfileError("نام و نام خانوادگی نمی‌تواند خالی باشد.");
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim() || undefined,
      });
      setProfileSuccess("اطلاعات پروفایل با موفقیت بروزرسانی شد.");
    } catch (err: any) {
      setProfileError(err?.message || "خطا در بروزرسانی پروفایل");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("لطفاً تمام فیلدهای رمز عبور را وارد کنید.");
      return;
    }
    if (newPassword.length < 4) {
      setPasswordError("رمز عبور جدید باید حداقل ۴ کاراکتر باشد.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("رمز عبور جدید و تکرار آن مطابقت ندارند.");
      return;
    }

    setSavingPassword(true);
    try {
      const msg = await changePassword(currentPassword, newPassword);
      setPasswordSuccess(msg);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPasswordError(err?.message || "خطا در تغییر رمز عبور");
    } finally {
      setSavingPassword(false);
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
            <form onSubmit={handleProfileSave} className="space-y-5">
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
                  value={firstName}
                  onChange={(e: any) => setFirstName(e.target.value)}
                  className="rounded-xl"
                  prefix={<UserIcon className="size-4.5" />}
                  required
                />
                <Input
                  label="نام خانوادگی"
                  value={lastName}
                  onChange={(e: any) => setLastName(e.target.value)}
                  className="rounded-xl"
                  prefix={<UserIcon className="size-4.5" />}
                  required
                />
                <Input
                  label="ایمیل"
                  type="email"
                  placeholder="example@mail.com"
                  value={email}
                  onChange={(e: any) => setEmail(e.target.value)}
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
            <form onSubmit={handlePasswordChange} className="space-y-4">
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
                  value={currentPassword}
                  onChange={(e: any) => setCurrentPassword(e.target.value)}
                  prefix={<LockClosedIcon className="size-4.5" />}
                  className="rounded-xl"
                />
                <Input
                  label="رمز عبور جدید"
                  type="password"
                  placeholder="حداقل ۴ کاراکتر"
                  value={newPassword}
                  onChange={(e: any) => setNewPassword(e.target.value)}
                  prefix={<LockClosedIcon className="size-4.5" />}
                  className="rounded-xl"
                />
                <Input
                  label="تکرار رمز عبور جدید"
                  type="password"
                  placeholder="********"
                  value={confirmPassword}
                  onChange={(e: any) => setConfirmPassword(e.target.value)}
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
