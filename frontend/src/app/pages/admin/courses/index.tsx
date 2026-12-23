import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { Page } from "@/components/shared/Page";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Pagination } from "@/components/shared/Pagination";
import { JalaliDatePicker } from "@/components/shared/JalaliDatePicker";
import { toJalaliDisplay } from "@/utils/jalali";
import { Card, Button } from "@/components/ui";
import {
  PlusIcon,
  AcademicCapIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  PencilSquareIcon,
  TrashIcon,
  UserPlusIcon,
  XMarkIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import {
  getAdminCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getAdminUsers,
  assignTeacherToCourse,
  addStudentToCourse,
  removeStudentFromCourse,
  getAdminCourseById,
  getAdminCourseExams,
} from "@/services/admin.service";
import { Course, CoursePayload } from "@/types/course.types";
import { Exam } from "@/types/exam.types";
import { User } from "@/types/user.types";
import { toast } from "sonner";

const courseSchema = yup.object().shape({
  title: yup.string().trim().max(100, "عنوان دوره حداکثر ۱۰۰ کاراکتر می‌تواند باشد").required("عنوان دوره الزامی است"),
  courseCode: yup.string().trim().max(50, "شناسه یکتا حداکثر ۵۰ کاراکتر می‌تواند باشد").required("شناسه یکتای دوره الزامی است"),
  startDate: yup.string().required("تاریخ شروع الزامی است"),
  endDate: yup
    .string()
    .required("تاریخ پایان الزامی است")
    .test("after-start", "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد", function (value) {
      const { startDate } = this.parent;
      if (!startDate || !value) return true;
      return value >= startDate;
    }),
  description: yup.string().max(500, "توضیحات حداکثر ۵۰۰ کاراکتر می‌تواند باشد").optional().default(""),
  teacherId: yup.string().optional().default(""),
});

type CourseFormValues = yup.InferType<typeof courseSchema>;

export default function AdminCoursesPage() {
  const { t } = useTranslation();
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(9);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);

  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormValues>({
    mode: "all",
    resolver: yupResolver(courseSchema),
    defaultValues: {
      title: "",
      courseCode: "",
      startDate: "",
      endDate: "",
      description: "",
      teacherId: "",
    },
  });

  const startDateValue = watch("startDate");
  const endDateValue = watch("endDate");

  const [selectedCourseForMembers, setSelectedCourseForMembers] = useState<Course | null>(null);
  const [selectedStudentToAdd, setSelectedStudentToAdd] = useState<string>("");

  const [selectedCourseForExams, setSelectedCourseForExams] = useState<Course | null>(null);
  const [courseExams, setCourseExams] = useState<Exam[]>([]);
  const [loadingCourseExams, setLoadingCourseExams] = useState(false);

  const openExamsModal = async (course: Course) => {
    setSelectedCourseForExams(course);
    setCourseExams([]);
    setLoadingCourseExams(true);
    try {
      const list = await getAdminCourseExams(course.id);
      setCourseExams(list);
    } catch {
      toast.error("خطا در دریافت لیست آزمون‌های دوره");
    } finally {
      setLoadingCourseExams(false);
    }
  };

  const fetchCourses = async (targetPage = page, targetSize = size) => {
    try {
      setLoading(true);
      const coursesRes = await getAdminCourses({ page: targetPage, size: targetSize });
      setCourses(coursesRes.content);
      setTotalElements(coursesRes.totalElements);
      setTotalPages(coursesRes.totalPages);
      setPage(coursesRes.page);
    } catch {
      setCourses([]);
      setTotalElements(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  const ensureTeachersLoaded = async () => {
    if (teachers.length > 0) return;
    try {
      const res = await getAdminUsers({ role: "TEACHER", status: "APPROVED", page: 0, size: 100 });
      setTeachers(res.content);
    } catch {
      // ignore
    }
  };

  const ensureStudentsLoaded = async () => {
    if (students.length > 0) return;
    try {
      const res = await getAdminUsers({ role: "STUDENT", status: "APPROVED", page: 0, size: 100 });
      setStudents(res.content);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchCourses(page, size);
  }, [page, size]);

  const openCreateModal = () => {
    setEditingCourse(null);
    reset({
      title: "",
      courseCode: "",
      startDate: "",
      endDate: "",
      description: "",
      teacherId: "",
    });
    setIsCourseModalOpen(true);
    ensureTeachersLoaded();
  };

  const openEditModal = (c: Course) => {
    setEditingCourse(c);
    reset({
      title: c.title,
      courseCode: c.courseCode,
      startDate: c.startDate,
      endDate: c.endDate,
      description: c.description || "",
      teacherId: c.teacher?.id ? String(c.teacher.id) : "",
    });
    setIsCourseModalOpen(true);
    ensureTeachersLoaded();
  };

  const handleSaveCourse = async (data: CourseFormValues) => {
    const payload: CoursePayload = {
      title: data.title,
      courseCode: data.courseCode,
      startDate: data.startDate,
      endDate: data.endDate,
      description: data.description || "",
      teacherId: data.teacherId ? Number(data.teacherId) : null,
    };
    try {
      if (editingCourse) {
        const updated = await updateCourse(editingCourse.id, payload);
        setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        toast.success("دوره با موفقیت ویرایش شد");
      } else {
        await createCourse(payload);
        toast.success("دوره جدید با موفقیت ایجاد شد");
        fetchCourses(0, size);
      }
      setIsCourseModalOpen(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "خطا در ذخیره دوره");
    }
  };

  const [deletingCourseId, setDeletingCourseId] = useState<number | null>(null);
  const [deletingCourseLoading, setDeletingCourseLoading] = useState(false);

  const handleDeleteCourse = (id: number) => {
    setDeletingCourseId(id);
  };

  const executeDeleteCourse = async () => {
    if (!deletingCourseId) return;
    setDeletingCourseLoading(true);
    try {
      await deleteCourse(deletingCourseId);
      toast.success("دوره حذف شد");
      setDeletingCourseId(null);
      fetchCourses(page, size);
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف دوره");
    } finally {
      setDeletingCourseLoading(false);
    }
  };

  const openMembersModal = async (course: Course) => {
    try {
      const [detailed] = await Promise.all([
        getAdminCourseById(course.id),
        ensureStudentsLoaded(),
      ]);
      setSelectedCourseForMembers(detailed);
    } catch {
      setSelectedCourseForMembers(course);
    }
  };

  const handleAddStudent = async () => {
    if (!selectedCourseForMembers || !selectedStudentToAdd) return;
    try {
      const updated = await addStudentToCourse(selectedCourseForMembers.id, selectedStudentToAdd);
      setSelectedCourseForMembers(updated);
      setCourses((prev) =>
        prev.map((c) => (c.id === updated.id ? { ...c, studentCount: updated.students?.length ?? updated.studentCount } : c))
      );
      setSelectedStudentToAdd("");
      toast.success("دانشجو به دوره اضافه شد");
    } catch (err: any) {
      toast.error(err.message || "خطا در افزودن دانشجو");
    }
  };

  const handleRemoveStudent = async (studentId: number) => {
    if (!selectedCourseForMembers) return;
    try {
      const updated = await removeStudentFromCourse(selectedCourseForMembers.id, studentId);
      setSelectedCourseForMembers(updated);
      setCourses((prev) =>
        prev.map((c) => (c.id === updated.id ? { ...c, studentCount: updated.students?.length ?? updated.studentCount } : c))
      );
      toast.success("دانشجو از دوره حذف شد");
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف دانشجو");
    }
  };

  return (
    <Page title={t("admin.courses.title")}>
      <div className="transition-content px-(--margin-x) pb-8 pt-5">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
              {t("admin.courses.title")}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t("admin.courses.subtitle")}
            </p>
          </div>
          <Button onClick={openCreateModal} variant="filled" className="h-10 gap-1.5 px-4 text-xs font-semibold">
            <PlusIcon className="size-4" />
            {t("admin.courses.createBtn")}
          </Button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <div className="col-span-full py-12 text-center text-xs text-gray-500">
              در حال دریافت دوره‌ها...
            </div>
          ) : courses.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-gray-500">
              هنوز دوره‌ای تعریف نشده است. از دکمه بالا برای ساخت دوره استفاده کنید.
            </div>
          ) : (
            courses.map((course) => (
              <Card key={course.id} className="flex flex-col justify-between p-5 hover:border-primary-400/50 transition-all">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-[11px] font-bold tracking-wider text-primary-600 dark:text-primary-400">
                        {course.courseCode}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-gray-100">
                        {course.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      فعال
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs text-gray-500 line-clamp-2 dark:text-gray-400 leading-relaxed">
                    {course.description || "بدون توضیحات تکمیلی"}
                  </p>

                  <div className="mt-4 space-y-2 rounded-xl bg-gray-50/70 p-3.5 text-xs text-gray-600 dark:bg-dark-800/40 dark:text-gray-300">
                    <div className="flex items-center gap-2">
                      <AcademicCapIcon className="size-4 text-primary-500" />
                      <span>
                        <strong>استاد: </strong>
                        {course.teacher ? `${course.teacher.firstName} ${course.teacher.lastName}` : (
                          <span className="text-amber-600 font-medium">تعیین نشده</span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserGroupIcon className="size-4 text-blue-500" />
                      <span>
                        <strong>دانشجویان عضو: </strong>
                        {course.studentCount ?? (course.students?.length || 0)} نفر
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarDaysIcon className="size-4 text-purple-500" />
                      <span>
                        <strong>بازه: </strong>
                        {toJalaliDisplay(course.startDate)} تا {toJalaliDisplay(course.endDate)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-gray-100 pt-3.5 dark:border-dark-600">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => openMembersModal(course)}
                      className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                    >
                      مدیریت اعضا (استاد/دانشجو) →
                    </button>
                    <button
                      onClick={() => openExamsModal(course)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
                    >
                      <ClipboardDocumentListIcon className="size-3.5" />
                      آزمون‌های دوره
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(course)}
                      title="ویرایش دوره"
                      className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-dark-800 dark:text-gray-400"
                    >
                      <PencilSquareIcon className="size-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course.id)}
                      title="حذف دوره"
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <TrashIcon className="size-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        <Pagination
          page={page}
          size={size}
          totalElements={totalElements}
          totalPages={totalPages}
          pageSizeOptions={[6, 9, 12, 24]}
          onPageChange={(newPage) => setPage(newPage)}
          onSizeChange={(newSize) => {
            setSize(newSize);
            setPage(0);
          }}
        />

        {isCourseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-dark-700 border border-gray-100 dark:border-dark-600">
              <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">
                {editingCourse ? "ویرایش دوره آموزشی" : "تعریف دوره جدید (Course)"}
              </h3>

              <form onSubmit={handleSubmit(handleSaveCourse)} className="mt-4 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">عنوان دوره *</label>
                    <input
                      type="text"
                      placeholder="مثلاً برنامه‌نویسی پیشرفته جاوا"
                      {...register("title")}
                      className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-hidden dark:bg-dark-800 dark:text-gray-200 ${
                        errors.title
                          ? "border-red-500 focus:border-red-500"
                          : "border-gray-200 focus:border-primary-500 dark:border-dark-600"
                      }`}
                    />
                    {errors.title && (
                      <p className="mt-1 text-[11px] text-red-500">{errors.title.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">شناسه یکتای دوره *</label>
                    <input
                      type="text"
                      placeholder="مثلاً CS-101"
                      {...register("courseCode")}
                      className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-hidden dark:bg-dark-800 dark:text-gray-200 ${
                        errors.courseCode
                          ? "border-red-500 focus:border-red-500"
                          : "border-gray-200 focus:border-primary-500 dark:border-dark-600"
                      }`}
                    />
                    {errors.courseCode && (
                      <p className="mt-1 text-[11px] text-red-500">{errors.courseCode.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <JalaliDatePicker
                      label="تاریخ شروع *"
                      value={startDateValue}
                      onChange={(iso) => setValue("startDate", iso, { shouldValidate: true })}
                    />
                    {errors.startDate && (
                      <p className="mt-1 text-[11px] text-red-500">{errors.startDate.message}</p>
                    )}
                  </div>
                  <div>
                    <JalaliDatePicker
                      label="تاریخ پایان *"
                      value={endDateValue}
                      onChange={(iso) => setValue("endDate", iso, { shouldValidate: true })}
                    />
                    {errors.endDate && (
                      <p className="mt-1 text-[11px] text-red-500">{errors.endDate.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-700 dark:text-gray-300">استاد دوره</label>
                  <select
                    {...register("teacherId")}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-primary-500 focus:outline-hidden dark:border-dark-600 dark:bg-dark-800 dark:text-gray-200"
                  >
                    <option value="">-- بدون استاد / انتخاب بعداً --</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.firstName} {t.lastName} ({t.username})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-700 dark:text-gray-300">توضیحات دوره</label>
                  <textarea
                    rows={2}
                    {...register("description")}
                    className="mt-1 w-full resize-none rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-primary-500 focus:outline-hidden dark:border-dark-600 dark:bg-dark-800 dark:text-gray-200"
                  />
                </div>

                <div className="mt-6 flex items-center justify-end gap-2 border-t border-gray-100 pt-4 dark:border-dark-600">
                  <Button variant="outlined" type="button" onClick={() => setIsCourseModalOpen(false)} className="h-9 px-4 text-xs">
                    انصراف
                  </Button>
                  <Button variant="filled" type="submit" disabled={isSubmitting} className="h-9 px-5 text-xs">
                    {isSubmitting ? "در حال ذخیره..." : editingCourse ? "ذخیره تغییرات" : "ایجاد دوره"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {selectedCourseForMembers && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl dark:bg-dark-700 border border-gray-100 dark:border-dark-600 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-dark-600">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                    اعضای دوره: {selectedCourseForMembers.title} ({selectedCourseForMembers.courseCode})
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-500">
                    مدیریت استاد دوره و لیست دانشجویان ثبت‌نام‌شده
                  </p>
                </div>
                <button
                  onClick={() => setSelectedCourseForMembers(null)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-dark-800"
                >
                  <XMarkIcon className="size-5" />
                </button>
              </div>

              <div className="mt-4 rounded-xl bg-primary-50/50 p-4 border border-primary-100 dark:border-primary-900/30 dark:bg-primary-950/20">
                <span className="text-[11px] font-bold text-primary-700 dark:text-primary-300">
                  استاد مدرس دوره:
                </span>
                <p className="mt-1 text-xs font-medium text-gray-800 dark:text-gray-200">
                  {selectedCourseForMembers.teacher ? (
                    `${selectedCourseForMembers.teacher.firstName} ${selectedCourseForMembers.teacher.lastName} (${selectedCourseForMembers.teacher.email || selectedCourseForMembers.teacher.username})`
                  ) : (
                    "هنوز استادی به این دوره اضافه نشده است."
                  )}
                </p>
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4 dark:border-dark-600">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  افزودن دانشجو به این دوره:
                </label>
                <div className="mt-2 flex gap-2">
                  <select
                    value={selectedStudentToAdd}
                    onChange={(e) => setSelectedStudentToAdd(e.target.value)}
                    className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-primary-500 focus:outline-hidden dark:border-dark-600 dark:bg-dark-800 dark:text-gray-200"
                  >
                    <option value="">-- انتخاب دانشجو از لیست افراد تایید شده --</option>
                    {students
                      .filter((s) => !selectedCourseForMembers.students?.some((cs) => cs.id === s.id))
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.firstName} {s.lastName} (کدملی: {s.nationalCode})
                        </option>
                      ))}
                  </select>
                  <Button onClick={handleAddStudent} variant="filled" className="h-9 px-4 text-xs">
                    افزودن
                  </Button>
                </div>
              </div>

              <div className="mt-5">
                <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  لیست دانشجویان عضو دوره ({selectedCourseForMembers.students?.length || 0} نفر):
                </h4>

                <div className="mt-2.5 max-h-56 overflow-y-auto rounded-xl border border-gray-100 dark:border-dark-600">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-gray-50 text-gray-500 dark:bg-dark-800 dark:text-gray-400">
                      <tr>
                        <th className="px-3.5 py-2">نام و نام خانوادگی</th>
                        <th className="px-3.5 py-2">کد ملی</th>
                        <th className="px-3.5 py-2 text-center">عملیات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-dark-600">
                      {(!selectedCourseForMembers.students || selectedCourseForMembers.students.length === 0) ? (
                        <tr>
                          <td colSpan={3} className="py-4 text-center text-gray-400">
                            هیچ دانشجویی عضو این دوره نیست
                          </td>
                        </tr>
                      ) : (
                        selectedCourseForMembers.students.map((st) => (
                          <tr key={st.id}>
                            <td className="px-3.5 py-2 font-medium text-gray-800 dark:text-gray-200">
                              {st.firstName} {st.lastName}
                            </td>
                            <td className="px-3.5 py-2 font-mono text-gray-500">
                              {st.nationalCode}
                            </td>
                            <td className="px-3.5 py-2 text-center">
                              <button
                                onClick={() => handleRemoveStudent(st.id)}
                                className="text-red-500 hover:text-red-700 text-xs"
                              >
                                حذف از دوره
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-6 flex justify-end border-t border-gray-100 pt-4 dark:border-dark-600">
                <Button variant="outlined" onClick={() => setSelectedCourseForMembers(null)} className="h-9 px-5 text-xs">
                  بستن
                </Button>
              </div>
            </div>
          </div>
        )}
        {selectedCourseForExams && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-dark-700 border border-gray-100 dark:border-dark-600">
              <div className="flex items-start justify-between border-b border-gray-100 pb-4 dark:border-dark-600">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                    آزمون‌های دوره: {selectedCourseForExams.title} ({selectedCourseForExams.courseCode})
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                    فهرست آزمون‌های تعریف‌شده برای این دوره
                  </p>
                </div>
                <button
                  onClick={() => setSelectedCourseForExams(null)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-dark-800"
                >
                  <XMarkIcon className="size-5" />
                </button>
              </div>

              <div className="mt-4 max-h-72 overflow-y-auto space-y-2.5">
                {loadingCourseExams ? (
                  <p className="py-8 text-center text-xs text-gray-500 dark:text-gray-400">
                    در حال دریافت آزمون‌های دوره...
                  </p>
                ) : courseExams.length === 0 ? (
                  <p className="py-8 text-center text-xs text-gray-500 dark:text-gray-400">
                    هنوز آزمونی برای این دوره تعریف نشده است.
                  </p>
                ) : (
                  courseExams.map((exam, idx) => (
                    <div
                      key={exam.id}
                      className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/70 px-4 py-3 dark:border-dark-600 dark:bg-dark-800/50"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-6 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                            {exam.title}
                          </p>
                          {exam.teacherName && (
                            <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                              طراح: {exam.teacherName}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-gray-600 border border-gray-200 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-300">
                        <ClockIcon className="size-3.5 text-primary-500" />
                        {exam.durationMinutes} دقیقه
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-5 flex justify-end border-t border-gray-100 pt-4 dark:border-dark-600">
                <Button variant="outlined" onClick={() => setSelectedCourseForExams(null)} className="h-9 px-5 text-xs">
                  بستن
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      <ConfirmModal
        isOpen={Boolean(deletingCourseId)}
        title="تایید حذف دوره"
        message="آیا از حذف این دوره مطمئن هستید؟ این عملیات قابل بازگشت نیست."
        confirmLabel="بله، حذف شود"
        loading={deletingCourseLoading}
        onConfirm={executeDeleteCourse}
        onCancel={() => setDeletingCourseId(null)}
      />
    </Page>
  );
}
