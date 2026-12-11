import { useState } from "react";
import {
  EnvelopeIcon,
  IdentificationIcon,
  LockClosedIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

import { Button, Input } from "@/components/ui";
import { useAuthContext } from "@/app/contexts/auth/context";
import { getRoleLabel } from "@/utils/role-translator";
import { changePassword } from "@/services/auth.service";

export default function General() {
  const { user } = useAuthContext();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMsg("لطفاً تمام فیلدهای رمز عبور را وارد کنید.");
      return;
    }
    if (newPassword.length < 4) {
      setErrorMsg("رمز عبور جدید باید حداقل ۴ کاراکتر باشد.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("رمز عبور جدید و تکرار آن مطابقت ندارند.");
      return;
    }

    setSaving(true);
    try {
      const msg = await changePassword(currentPassword, newPassword);
      setSuccessMsg(msg);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setErrorMsg(err?.message || "خطا در تغییر رمز عبور");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-3xl 2xl:max-w-5xl">
      <h5 className="dark:text-dark-50 text-lg font-medium text-gray-800">
        پروفایل کاربری
      </h5>
      <p className="dark:text-dark-200 mt-0.5 text-sm text-gray-500">
        مشخصات حساب کاربری شما و تغییر رمز عبور
      </p>
      <div className="dark:bg-dark-500 my-5 h-px bg-gray-200" />

      {/* User Info (Read-only) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&_.prefix]:pointer-events-none">
        <Input
          label="نام و نام خانوادگی"
          value={user ? `${user.firstName} ${user.lastName}` : ""}
          readOnly
          className="rounded-xl bg-gray-50 dark:bg-dark-800"
          prefix={<UserIcon className="size-4.5" />}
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
        <Input
          label="ایمیل"
          value={user?.email || "-"}
          readOnly
          className="rounded-xl bg-gray-50 dark:bg-dark-800"
          prefix={<EnvelopeIcon className="size-4.5" />}
        />
      </div>

      <div className="dark:bg-dark-500 my-7 h-px bg-gray-200" />

      {/* Change Password Form */}
      <form onSubmit={handlePasswordChange} className="space-y-4">
        <div>
          <p className="dark:text-dark-100 text-base font-medium text-gray-800">
            تغییر رمز عبور
          </p>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-dark-300">
            برای تغییر رمز عبور، رمز فعلی و رمز جدید خود را وارد نمایید.
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
            {successMsg}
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
          <Button type="submit" color="primary" disabled={saving}>
            {saving ? "در حال ثبت..." : "تغییر رمز عبور"}
          </Button>
        </div>
      </form>
    </div>
  );
}
