import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  ClipboardDocumentCheckIcon,
  ClockIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  AcademicCapIcon,
  ArrowRightIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Pagination } from "@/components/shared/Pagination";
import { Button, Card, Input, Spinner } from "@/components/ui";
import { toast } from "sonner";
import { Course } from "@/types/course.types";
import { Exam, ExamPayload } from "@/types/exam.types";
import { teacherService } from "@/services/teacher.service";

const examSchema = yup.object().shape({
  title: yup.string().trim().max(150, "عنوان آزمون حداکثر ۱۵۰ کاراکتر می‌تواند باشد").required("عنوان آزمون الزامی است"),
  durationMinutes: yup
    .number()
    .typeError("مدت زمان باید عدد باشد")
    .min(1, "مدت زمان آزمون باید حداقل ۱ دقیقه باشد")
    .required("مدت زمان آزمون الزامی است"),
  description: yup.string().max(1000, "توضیحات حداکثر ۱۰۰۰ کاراکتر می‌تواند باشد").optional().default(""),
});

type ExamFormValues = yup.InferType<typeof examSchema>;

export default function TeacherExamsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCourseId = searchParams.get("courseId");

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourseId || "");
  const [exams, setExams] = useState<Exam[]>([]);
  const [loadingCourses, setLoadingCourses] = useState<boolean>(true);
  const [loadingExams, setLoadingExams] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors: formErrors, isSubmitting: saving },
  } = useForm<ExamFormValues>({
    mode: "all",
    resolver: yupResolver(examSchema),
    defaultValues: {
      title: "",
      durationMinutes: 30,
      description: "",
    },
  });

  const fetchTeacherCourses = async () => {
    setLoadingCourses(true);
    try {
      const res = await teacherService.getMyCourses({ page: 0, size: 100 });
      setCourses(res.content);
      if (!selectedCourseId && res.content.length > 0) {
        const firstId = String(res.content[0].id);
        setSelectedCourseId(firstId);
        setSearchParams({ courseId: firstId });
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "خطا در بارگذاری دوره‌های استاد");
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchExams = async (courseId: string, targetPage = page, targetSize = size) => {
    if (!courseId) return;
    setLoadingExams(true);
    setError(null);
    try {
      const res = await teacherService.getCourseExams(courseId, { page: targetPage, size: targetSize });
      setExams(res.content);
      setTotalElements(res.totalElements);
      setTotalPages(res.totalPages);
      setPage(res.page);
    } catch (err: any) {
      setError(err?.response?.data?.message || "خطا در بارگذاری آزمون‌های دوره");
    } finally {
      setLoadingExams(false);
    }
  };

  useEffect(() => {
    fetchTeacherCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      fetchExams(selectedCourseId, page, size);
    }
  }, [selectedCourseId, page, size]);

  const handleCourseChange = (id: string) => {
    setPage(0);
    setSelectedCourseId(id);
    setSearchParams({ courseId: id });
  };

  const openCreateModal = () => {
    setEditingExam(null);
    reset({
      title: "",
      description: "",
      durationMinutes: 30,
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (exam: Exam) => {
    setEditingExam(exam);
    reset({
      title: exam.title,
      description: exam.description || "",
      durationMinutes: exam.durationMinutes,
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSaveExam = async (data: ExamFormValues) => {
    setModalError(null);

    const payload: ExamPayload = {
      title: data.title,
      description: data.description?.trim() || undefined,
      durationMinutes: Number(data.durationMinutes),
    };

    try {
      if (editingExam) {
        await teacherService.updateExam(editingExam.id, payload);
      } else {
        await teacherService.createExam(selectedCourseId, payload);
      }
      setIsModalOpen(false);
      fetchExams(selectedCourseId);
    } catch (err: any) {
      setModalError(err?.response?.data?.message || err?.message || "خطا در ذخیره آزمون");
    }
  };

  const [deletingExam, setDeletingExam] = useState<{ id: number; title: string } | null>(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const handleDeleteExam = (examId: number, title: string) => {
    setDeletingExam({ id: examId, title });
  };

  const executeDeleteExam = async () => {
    if (!deletingExam) return;
    setDeletingLoading(true);
    try {
      await teacherService.deleteExam(deletingExam.id);
      toast.success("آزمون با موفقیت حذف شد");
      setDeletingExam(null);
      fetchExams(selectedCourseId);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "خطا در حذف آزمون");
    } finally {
      setDeletingLoading(false);
    }
  };

  const activeCourse = courses.find((c) => String(c.id) === selectedCourseId);

  return (
    <Page title="مدیریت آزمون‌های دوره">
      <div className="transition-content px-(--margin-x) pb-8 pt-5">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Link to="/teacher/courses" className="hover:text-primary-600 flex items-center gap-1">
                <AcademicCapIcon className="size-4" />
                دوره‌های من
              </Link>
              <span>/</span>
              <span className="text-gray-800 dark:text-gray-200 font-medium">مدیریت آزمون‌ها</span>
            </div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <ClipboardDocumentCheckIcon className="size-6 text-primary-600 dark:text-primary-400" />
              آزمون‌های دوره: {activeCourse ? activeCourse.title : "..."}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              تعریف آزمون جدید، تنظیم زمان و مدیریت سوالات دوره
            </p>
          </div>

          <div className="flex items-center gap-3">
            {selectedCourseId && (
              <Button color="primary" onClick={openCreateModal} className="flex items-center gap-1.5 shadow-sm">
                <PlusIcon className="size-4" />
                تعریف آزمون جدید
              </Button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            انتخاب دوره:
          </label>
          <select
            value={selectedCourseId}
            onChange={(e) => handleCourseChange(e.target.value)}
            disabled={loadingCourses || courses.length === 0}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-xs focus:border-primary-500 focus:outline-hidden dark:border-dark-border dark:bg-dark-card dark:text-gray-200"
          >
            {courses.length === 0 && <option value="">دوره‌ای یافت نشد</option>}
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.courseCode})
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {loadingExams ? (
          <div className="mt-12 flex justify-center">
            <Spinner className="size-8 text-primary-600" />
          </div>
        ) : !selectedCourseId ? (
          <div className="mt-10 rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-dark-border">
            <p className="text-sm text-gray-500">لطفاً ابتدا یک دوره را انتخاب کنید.</p>
          </div>
        ) : exams.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-dark-border">
            <DocumentTextIcon className="mx-auto size-12 text-gray-400" />
            <h3 className="mt-4 text-base font-medium text-gray-800 dark:text-gray-200">
              هنوز آزمونی برای این دوره تعریف نشده است
            </h3>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              برای ساخت آزمون جدید بر روی دکمه «تعریف آزمون جدید» کلیک کنید.
            </p>
            <Button color="primary" onClick={openCreateModal} className="mt-5 inline-flex items-center gap-1">
              <PlusIcon className="size-4" />
              تعریف اولین آزمون
            </Button>
          </div>
        ) : (
          <>
          <div className="mt-6 space-y-4">
            {exams.map((exam) => (
              <Card
                key={exam.id}
                className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5 shadow-xs transition-shadow hover:shadow-md md:flex-row md:items-center md:justify-between dark:border-dark-border dark:bg-dark-card"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                      {exam.title}
                    </h3>
                  </div>

                  {exam.description && (
                    <p className="mt-1.5 text-xs text-gray-600 dark:text-gray-400">
                      {exam.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                      <ClockIcon className="size-3.5" />
                      مدت زمان: {exam.durationMinutes} دقیقه
                    </span>
                    <span>دوره: {exam.courseTitle || activeCourse?.title}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 md:border-t-0 md:pt-0 dark:border-dark-border">
                  <Link
                    to={`/teacher/question-bank?examId=${exam.id}&courseId=${selectedCourseId}`}
                    className="flex items-center gap-1 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100 dark:bg-primary-950/50 dark:text-primary-300"
                  >
                    مدیریت سوالات
                    <ArrowRightIcon className="size-3 rtl:rotate-180" />
                  </Link>
                  <Link
                    to={`/teacher/grading?examId=${exam.id}&courseId=${selectedCourseId}`}
                    className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300"
                  >
                    نمره‌دهی و نتایج
                  </Link>
                  <Button
                    variant="outlined"
                    size="sm"
                    onClick={() => openEditModal(exam)}
                    className="flex items-center gap-1"
                  >
                    <PencilSquareIcon className="size-4" />
                    ویرایش آزمون
                  </Button>
                  <Button
                    variant="outlined"
                    size="sm"
                    onClick={() => handleDeleteExam(exam.id, exam.title)}
                    className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    <TrashIcon className="size-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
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
          </>
        )}

        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-dark-card border dark:border-dark-border">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {editingExam ? "ویرایش آزمون" : "تعریف آزمون جدید"}
              </h2>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                مشخصات آزمون را وارد کرده و زمان آن را بر حسب دقیقه تعیین نمایید.
              </p>

              {modalError && (
                <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleSubmit(handleSaveExam)} className="mt-4 space-y-4">
                <div>
                  <Input
                    label="عنوان آزمون *"
                    placeholder="مثال: آزمون میان‌ترم مبانی برنامه‌نویسی"
                    {...register("title")}
                    error={formErrors.title?.message}
                  />
                </div>

                <div>
                  <Input
                    label="مدت زمان آزمون (به دقیقه) *"
                    type="number"
                    min={1}
                    placeholder="مثال: ۴۵"
                    {...register("durationMinutes")}
                    error={formErrors.durationMinutes?.message}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-dark-200 mb-1.5">
                    توضیحات و دستورالعمل آزمون
                  </label>
                  <textarea
                    rows={3}
                    placeholder="توضیحات لازم برای دانشجویان..."
                    {...register("description")}
                    className={`w-full resize-none rounded-lg border p-2.5 text-xs text-gray-800 shadow-xs focus:outline-hidden dark:bg-dark-card dark:text-gray-200 ${
                      formErrors.description
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-300 focus:border-primary-500 dark:border-dark-border"
                    }`}
                  />
                  {formErrors.description && (
                    <p className="mt-1 text-[11px] text-red-500">{formErrors.description.message}</p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() => setIsModalOpen(false)}
                    disabled={saving}
                  >
                    انصراف
                  </Button>
                  <Button type="submit" color="primary" disabled={saving}>
                    {saving ? "در حال ذخیره..." : editingExam ? "بروزرسانی آزمون" : "ایجاد آزمون"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deletingExam)}
        title="تایید حذف آزمون"
        message={`آیا از حذف آزمون «${deletingExam?.title || ""}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.`}
        confirmLabel="بله، حذف شود"
        loading={deletingLoading}
        onConfirm={executeDeleteExam}
        onCancel={() => setDeletingExam(null)}
      />
    </Page>
  );
}
