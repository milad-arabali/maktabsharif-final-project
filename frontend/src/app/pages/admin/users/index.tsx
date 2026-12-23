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
  CheckIcon,
  KeyIcon,
  XMarkIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { getAdminUsers, approveUser, rejectUser, updateUser, deleteUser, resetUserPassword } from "@/services/admin.service";
import { User } from "@/types/user.types";
import { toast } from "sonner";

const editUserSchema = yup.object().shape({
  firstName: yup.string().trim().max(50, "نام حداکثر ۵۰ کاراکتر می‌تواند باشد").required("نام الزامی است"),
  lastName: yup.string().trim().max(50, "نام خانوادگی حداکثر ۵۰ کاراکتر می‌تواند باشد").required("نام خانوادگی الزامی است"),
  role: yup.string().oneOf(["TEACHER", "STUDENT"], "نقش نامعتبر است").required("نقش الزامی است"),
});

type EditUserFormValues = yup.InferType<typeof editUserSchema>;

export default function AdminUsersPage() {
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);

  const [editingUser, setEditingUser] = useState<User | null>(null);

  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEditForm,
    formState: { errors: editErrors, isSubmitting: savingEdit },
  } = useForm<EditUserFormValues>({
    mode: "all",
    resolver: yupResolver(editUserSchema),
  });

  const fetchUsers = async (targetPage = page, targetSize = size) => {
    try {
      setLoading(true);
      const res = await getAdminUsers({
        search: search || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        page: targetPage,
        size: targetSize,
      });
      setUsers(res.content);
      setTotalElements(res.totalElements);
      setTotalPages(res.totalPages);
      setPage(res.page);
    } catch {
      setUsers([]);
      setTotalElements(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page, size);
  }, [page, size, roleFilter, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page !== 0) {
      setPage(0);
    } else {
      fetchUsers(0, size);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setRoleFilter("");
    setStatusFilter("");
    setPage(0);
    setLoading(true);
    getAdminUsers({ page: 0, size })
      .then((res) => {
        setUsers(res.content);
        setTotalElements(res.totalElements);
        setTotalPages(res.totalPages);
        setPage(res.page);
      })
      .catch(() => {
        setUsers([]);
        setTotalElements(0);
        setTotalPages(0);
      })
      .finally(() => setLoading(false));
  };

  const handleApprove = async (id: number) => {
    try {
      await approveUser(id);
      toast.success("کاربر با موفقیت تایید شد");
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "خطا در تایید کاربر");
    }
  };

  const [confirmAction, setConfirmAction] = useState<{ type: "reject" | "delete" | "resetPassword"; id: number; label?: string } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const handleReject = (id: number) => {
    setConfirmAction({ type: "reject", id });
  };

  const handleDelete = (id: number) => {
    setConfirmAction({ type: "delete", id });
  };

  const handleResetPassword = (u: User) => {
    setConfirmAction({ type: "resetPassword", id: u.id, label: `${u.firstName} ${u.lastName} (${u.nationalCode || "-"})` });
  };

  const executeConfirm = async () => {
    if (!confirmAction) return;
    setConfirmLoading(true);
    try {
      if (confirmAction.type === "reject") {
        await rejectUser(confirmAction.id);
        toast.success("ثبت‌نام کاربر رد شد");
      } else if (confirmAction.type === "resetPassword") {
        const msg = await resetUserPassword(confirmAction.id);
        toast.success(msg);
      } else {
        await deleteUser(confirmAction.id);
        toast.success("کاربر حذف شد");
      }
      setConfirmAction(null);
      fetchUsers();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          err.message ||
          (confirmAction.type === "reject"
            ? "خطا در رد کاربر"
            : confirmAction.type === "resetPassword"
            ? "خطا در بازنشانی رمز عبور"
            : "خطا در حذف کاربر")
      );
    } finally {
      setConfirmLoading(false);
    }
  };

  const openEditModal = (u: User) => {
    setEditingUser(u);
    resetEditForm({
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      role: u.role === "TEACHER" ? "TEACHER" : "STUDENT",
    });
  };

  const handleSaveEdit = async (data: EditUserFormValues) => {
    if (!editingUser) return;
    try {
      await updateUser(editingUser.id, {
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role as "TEACHER" | "STUDENT",
      });
      toast.success("اطلاعات کاربر بروزرسانی شد");
      setEditingUser(null);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "خطا در ذخیره تغییرات");
    }
  };

  const pendingCount = users.filter((u) => u.status === "PENDING").length;

  return (
    <Page title={t("nav.admin.users")}>
      <div className="transition-content px-(--margin-x) pb-8 pt-5">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
              {t("admin.users.title")}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t("admin.users.subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300">
              {t("admin.users.pendingCount")} {pendingCount}
            </span>
          </div>
        </div>

        <Card className="mt-5 p-4 sm:p-5">
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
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
                  onClick={() => {
                    setSearch("");
                    if (page !== 0) setPage(0);
                    else {
                      setLoading(true);
                      getAdminUsers({
                        role: roleFilter || undefined,
                        status: statusFilter || undefined,
                        page: 0,
                        size,
                      })
                        .then((res) => {
                          setUsers(res.content);
                          setTotalElements(res.totalElements);
                          setTotalPages(res.totalPages);
                          setPage(res.page);
                        })
                        .finally(() => setLoading(false));
                    }
                  }}
                  title="پاک کردن متن جستجو"
                  className="absolute left-2.5 top-2.5 rounded-md p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-dark-700 dark:hover:text-gray-200"
                >
                  <XMarkIcon className="size-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-medium text-gray-700 focus:border-primary-500 focus:outline-hidden dark:border-dark-600 dark:bg-dark-800 dark:text-gray-200"
              >
                <option value="">{t("admin.users.allRoles")}</option>
                <option value="TEACHER">{t("admin.users.teachers")}</option>
                <option value="STUDENT">{t("admin.users.students")}</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-medium text-gray-700 focus:border-primary-500 focus:outline-hidden dark:border-dark-600 dark:bg-dark-800 dark:text-gray-200"
              >
                <option value="">{t("admin.users.allStatuses")}</option>
                <option value="PENDING">{t("common.status.PENDING")}</option>
                <option value="APPROVED">{t("common.status.APPROVED")}</option>
                <option value="REJECTED">{t("common.status.REJECTED")}</option>
              </select>

              <Button type="submit" variant="filled" className="h-9 px-4 text-xs">
                {t("common.applyFilter")}
              </Button>
              {(search || roleFilter || statusFilter) && (
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleClearFilters}
                  className="h-9 px-3 text-xs flex items-center gap-1 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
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
                  <th className="px-5 py-3.5 font-bold">{t("admin.users.role")}</th>
                  <th className="px-5 py-3.5 font-bold">{t("admin.users.accountStatus")}</th>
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
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      {t("common.noData")}
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-800/30 transition-colors">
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
                      <td className="px-5 py-4 text-gray-600 dark:text-gray-300 font-mono">
                        {u.username}
                      </td>
                      <td className="px-5 py-4 text-gray-600 dark:text-gray-300 font-mono">
                        {u.nationalCode}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            u.role === "TEACHER"
                              ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                              : u.role === "ADMIN"
                              ? "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300"
                              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                          }`}
                        >
                          {t(`common.roles.${u.role}`)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            u.status === "PENDING"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                              : u.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                              : "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300"
                          }`}
                        >
                          {t(`common.status.${u.status}`)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {u.status === "PENDING" && (
                            <>
                              <button
                                onClick={() => handleApprove(u.id)}
                                title="تایید ثبت‌نام"
                                className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
                              >
                                <CheckIcon className="size-4" />
                              </button>
                              <button
                                onClick={() => handleReject(u.id)}
                                title="رد ثبت‌نام"
                                className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-300"
                              >
                                <XMarkIcon className="size-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => openEditModal(u)}
                            title="ویرایش اطلاعات و نقش"
                            className="rounded-lg bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200 dark:bg-dark-800 dark:text-gray-300"
                          >
                            <PencilSquareIcon className="size-4" />
                          </button>
                          <button
                            onClick={() => handleResetPassword(u)}
                            title="بازنشانی رمز عبور به کد ملی"
                            className="rounded-lg bg-amber-50 p-1.5 text-amber-600 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300"
                          >
                            <KeyIcon className="size-4" />
                          </button>
                          {u.role !== "ADMIN" && (
                            <button
                              onClick={() => handleDelete(u.id)}
                              title="حذف کاربر"
                              className="rounded-lg bg-red-50 p-1.5 text-red-500 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400"
                            >
                              <TrashIcon className="size-4" />
                            </button>
                          )}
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

        {editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-dark-700 border border-gray-100 dark:border-dark-600">
              <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">
                ویرایش اطلاعات کاربر ({editingUser.username})
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                می‌توانید اطلاعات فردی و نقش کاربر (استاد / دانشجو) را تغییر دهید.
              </p>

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
                <div>
                  <label className="text-xs font-medium text-gray-700 dark:text-gray-300">نقش کاربر</label>
                  <select
                    {...registerEdit("role")}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-primary-500 focus:outline-hidden dark:border-dark-600 dark:bg-dark-800 dark:text-gray-200"
                  >
                    <option value="TEACHER">استاد</option>
                    <option value="STUDENT">دانشجو</option>
                  </select>
                  {editErrors.role && (
                    <p className="mt-1 text-[11px] text-red-500">{editErrors.role.message}</p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-end gap-2 border-t border-gray-100 pt-4 dark:border-dark-600">
                  <Button type="button" variant="outlined" onClick={() => setEditingUser(null)} className="h-9 px-4 text-xs">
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
        isOpen={Boolean(confirmAction)}
        title={
          confirmAction?.type === "reject"
            ? "تایید رد ثبت‌نام"
            : confirmAction?.type === "resetPassword"
            ? "تایید بازنشانی رمز عبور"
            : "تایید حذف کاربر"
        }
        message={
          confirmAction?.type === "reject"
            ? "آیا از رد ثبت‌نام این کاربر مطمئن هستید؟"
            : confirmAction?.type === "resetPassword"
            ? `آیا از بازنشانی رمز عبور «${confirmAction?.label}» به کد ملی پیش‌فرض مطمئن هستید؟`
            : "آیا از حذف این کاربر مطمئن هستید؟ این عملیات قابل بازگشت نیست."
        }
        confirmLabel={
          confirmAction?.type === "reject"
            ? "بله، رد شود"
            : confirmAction?.type === "resetPassword"
            ? "بله، بازنشانی شود"
            : "بله، حذف شود"
        }
        variant={confirmAction?.type === "resetPassword" ? "primary" : "danger"}
        loading={confirmLoading}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </Page>
  );
}
