import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { Page } from "@/components/shared/Page";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Pagination } from "@/components/shared/Pagination";
import { Card, Button, Avatar } from "@/components/ui";
import {
  KeyIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  ShieldCheckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { getAdminUsers, updateUser, resetUserPassword } from "@/services/admin.service";
import { User } from "@/types/user.types";
import { toast } from "sonner";

const editAdminSchema = yup.object().shape({
  firstName: yup.string().trim().max(50, "نام حداکثر ۵۰ کاراکتر می‌تواند باشد").required("نام الزامی است"),
  lastName: yup.string().trim().max(50, "نام خانوادگی حداکثر ۵۰ کاراکتر می‌تواند باشد").required("نام خانوادگی الزامی است"),
});

type EditAdminFormValues = yup.InferType<typeof editAdminSchema>;

export default function AdminManagersPage() {
  const { t } = useTranslation();
  const [admins, setAdmins] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);

  const [editingAdmin, setEditingAdmin] = useState<User | null>(null);
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [resetLoading, setResetLoading] = useState<boolean>(false);

  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEditForm,
    formState: { errors: editErrors, isSubmitting: savingEdit },
  } = useForm<EditAdminFormValues>({
    mode: "all",
    resolver: yupResolver(editAdminSchema),
  });

  const fetchAdmins = async (targetPage = page, targetSize = size, targetSearch = search) => {
    try {
      setLoading(true);
      const res = await getAdminUsers({
        role: "ADMIN",
        search: targetSearch || undefined,
        page: targetPage,
        size: targetSize,
      });
      setAdmins(res.content);
      setTotalElements(res.totalElements);
      setTotalPages(res.totalPages);
      setPage(res.page);
    } catch {
      setAdmins([]);
      setTotalElements(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins(page, size, search);
  }, [page, size]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page !== 0) {
      setPage(0);
    } else {
      fetchAdmins(0, size, search);
    }
  };

  const handleClearSearch = () => {
    setSearch("");
    setPage(0);
    fetchAdmins(0, size, "");
  };

  const openEditModal = (u: User) => {
    setEditingAdmin(u);
    resetEditForm({
      firstName: u.firstName || "",
      lastName: u.lastName || "",
    });
  };

  const handleSaveEdit = async (data: EditAdminFormValues) => {
    if (!editingAdmin) return;
    try {
      await updateUser(editingAdmin.id, {
        firstName: data.firstName,
        lastName: data.lastName,
        role: "ADMIN",
      });
      toast.success("اطلاعات مدیر بروزرسانی شد");
      setEditingAdmin(null);
      fetchAdmins(page, size, search);
    } catch (err: any) {
      toast.error(err.message || "خطا در ذخیره تغییرات");
    }
  };

  const executeResetPassword = async () => {
    if (!resetTarget) return;
    setResetLoading(true);
    try {
      const msg = await resetUserPassword(resetTarget.id);
      toast.success(msg);
      setResetTarget(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err.message || "خطا در بازنشانی رمز عبور");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <Page title={t("nav.admin.admins")}>
      <div className="transition-content px-(--margin-x) pb-8 pt-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-gray-800 dark:text-gray-100">
              <ShieldCheckIcon className="size-6 text-purple-600 dark:text-purple-400" />
              {t("admin.admins.title")}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t("admin.admins.subtitle")}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 ring-1 ring-inset ring-purple-600/20 dark:bg-purple-950/40 dark:text-purple-300">
            {t("admin.admins.totalAdmins")} {totalElements}
          </span>
        </div>

        <Card className="mt-5 p-4 sm:p-5">
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("admin.users.searchPlaceholder")}
                className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-2.5 pr-10 pl-9 text-xs font-medium focus:border-primary-500 focus:bg-white focus:outline-hidden dark:border-dark-600 dark:bg-dark-800 dark:text-gray-200"
              />
              <MagnifyingGlassIcon className="pointer-events-none absolute right-3 top-3 size-4 text-gray-400" />
              {search && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  title={t("common.clearSearch")}
                  className="absolute left-2.5 top-2.5 rounded-md p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-dark-700 dark:hover:text-gray-200"
                >
                  <XMarkIcon className="size-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button type="submit" variant="filled" className="h-9 px-4 text-xs">
                {t("common.search")}
              </Button>
              {search && (
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleClearSearch}
                  className="flex h-9 items-center gap-1 border-red-200 px-3 text-xs text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <XMarkIcon className="size-3.5" />
                  {t("common.clearFilter")}
                </Button>
              )}
            </div>
          </form>
        </Card>

        <Card className="mt-5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="border-b border-gray-100 bg-gray-50/70 text-gray-500 dark:border-dark-600 dark:bg-dark-800/60 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-3.5 font-bold">تصویر</th>
                  <th className="px-5 py-3.5 font-bold">{t("admin.users.fullName")}</th>
                  <th className="px-5 py-3.5 font-bold">{t("admin.users.username")}</th>
                  <th className="px-5 py-3.5 font-bold">{t("admin.users.nationalCode")}</th>
                  <th className="px-5 py-3.5 font-bold">{t("admin.admins.email")}</th>
                  <th className="px-5 py-3.5 font-bold">{t("admin.users.role")}</th>
                  <th className="px-5 py-3.5 font-bold text-center">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-600">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      {t("common.loading")}
                    </td>
                  </tr>
                ) : admins.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      {t("common.noData")}
                    </td>
                  </tr>
                ) : (
                  admins.map((u) => (
                    <tr key={u.id} className="transition-colors hover:bg-gray-50/50 dark:hover:bg-dark-800/30">
                      <td className="px-5 py-3">
                        <Avatar
                          size={9}
                          src={u.profileImageUrl || "/images/avatar/avatar-12.jpg"}
                          alt={u.username}
                        />
                      </td>
                      <td className="px-5 py-4 font-bold text-gray-900 dark:text-gray-100">
                        {u.firstName} {u.lastName}
                      </td>
                      <td className="px-5 py-4 font-mono text-gray-600 dark:text-gray-300">
                        {u.username}
                      </td>
                      <td className="px-5 py-4 font-mono text-gray-600 dark:text-gray-300">
                        {u.nationalCode || "-"}
                      </td>
                      <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                        {u.email || "-"}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">
                          مدیر سامانه
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal(u)}
                            title="ویرایش مشخصات"
                            className="rounded-lg bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200 dark:bg-dark-800 dark:text-gray-300"
                          >
                            <PencilSquareIcon className="size-4" />
                          </button>
                          <button
                            onClick={() => setResetTarget(u)}
                            title="بازنشانی رمز عبور به کد ملی"
                            className="rounded-lg bg-amber-50 p-1.5 text-amber-600 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300"
                          >
                            <KeyIcon className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Pagination
          page={page}
          size={size}
          totalElements={totalElements}
          totalPages={totalPages}
          onPageChange={(newPage) => setPage(newPage)}
          onSizeChange={(newSize) => {
            setSize(newSize);
            setPage(0);
          }}
        />

        {editingAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl dark:border-dark-600 dark:bg-dark-700">
              <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">
                ویرایش اطلاعات مدیر ({editingAdmin.username})
              </h3>
              <form onSubmit={handleEditSubmit(handleSaveEdit)} className="mt-4 space-y-3.5">
                <div>
                  <label className="text-xs font-medium text-gray-700 dark:text-gray-300">نام</label>
                  <input
                    type="text"
                    {...registerEdit("firstName")}
                    className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-hidden dark:bg-dark-800 dark:text-gray-200 ${
                      editErrors.firstName
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-200 focus:border-primary-500 dark:border-dark-600"
                    }`}
                  />
                  {editErrors.firstName && (
                    <p className="mt-1 text-[11px] text-red-500">{editErrors.firstName.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700 dark:text-gray-300">نام خانوادگی</label>
                  <input
                    type="text"
                    {...registerEdit("lastName")}
                    className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-hidden dark:bg-dark-800 dark:text-gray-200 ${
                      editErrors.lastName
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-200 focus:border-primary-500 dark:border-dark-600"
                    }`}
                  />
                  {editErrors.lastName && (
                    <p className="mt-1 text-[11px] text-red-500">{editErrors.lastName.message}</p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-end gap-2 border-t border-gray-100 pt-4 dark:border-dark-600">
                  <Button type="button" variant="outlined" onClick={() => setEditingAdmin(null)} className="h-9 px-4 text-xs">
                    انصراف
                  </Button>
                  <Button type="submit" variant="filled" disabled={savingEdit} className="h-9 px-5 text-xs">
                    {savingEdit ? "در حال ذخیره..." : "ذخیره تغییرات"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(resetTarget)}
        title="تایید بازنشانی رمز عبور"
        message={`آیا از بازنشانی رمز عبور «${resetTarget?.firstName} ${resetTarget?.lastName}» به کد ملی پیش‌فرض (${resetTarget?.nationalCode || "-"}) مطمئن هستید؟`}
        confirmLabel="بله، بازنشانی شود"
        variant="primary"
        loading={resetLoading}
        onConfirm={executeResetPassword}
        onCancel={() => setResetTarget(null)}
      />
    </Page>
  );
}
