import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import {
  AcademicCapIcon,
  BookOpenIcon,
  CalendarIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  ArrowRightIcon
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { Pagination } from "@/components/shared/Pagination";
import { toJalaliDisplay } from "@/utils/jalali";
import { Button, Card, Spinner } from "@/components/ui";
import { Course } from "@/types/course.types";
import { teacherService } from "@/services/teacher.service";

export default function TeacherCoursesPage() {
  const { t } = useTranslation();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(9);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);

  const fetchCourses = async (targetPage = page, targetSize = size) => {
    setLoading(true);
    setError(null);
    try {
      const res = await teacherService.getMyCourses({ page: targetPage, size: targetSize });
      setCourses(res.content);
      setTotalElements(res.totalElements);
      setTotalPages(res.totalPages);
      setPage(res.page);
    } catch (err: any) {
      setError(err?.response?.data?.message || "خطا در دریافت دوره‌های استاد");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses(page, size);
  }, [page, size]);

  return (
    <Page title={t("nav.teacher.courses")}>
      <div className="transition-content px-(--margin-x) pb-8 pt-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <AcademicCapIcon className="size-6 text-primary-600 dark:text-primary-400" />
              {t("teacher.courses.title")}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t("teacher.courses.subtitle")}
            </p>
          </div>
          <Button variant="outlined" onClick={() => fetchCourses(page, size)} className="self-start sm:self-auto">
            {t("common.refresh")}
          </Button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-12 flex justify-center">
            <Spinner className="size-8 text-primary-600" />
          </div>
        ) : courses.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-dark-border">
            <BookOpenIcon className="mx-auto size-12 text-gray-400" />
            <h3 className="mt-4 text-base font-medium text-gray-800 dark:text-gray-200">
              {t("teacher.courses.empty")}
            </h3>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              پس از تعریف دوره و تخصیص آن به عنوان استاد توسط مدیر، دوره‌ها در این صفحه نمایش داده می‌شوند.
            </p>
          </div>
        ) : (
          <>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card
                key={course.id}
                className="flex flex-col justify-between rounded-xl border border-gray-200 p-5 shadow-xs transition-shadow hover:shadow-md dark:border-dark-border dark:bg-dark-card"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-primary-50 px-2 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950/50 dark:text-primary-300">
                      کد درس: {course.courseCode}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <UserGroupIcon className="size-4" />
                      {course.studentCount ?? 0} دانشجو
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-gray-900 dark:text-gray-100">
                    {course.title}
                  </h3>

                  {course.description && (
                    <p className="mt-2 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
                      {course.description}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
                    <CalendarIcon className="size-4" />
                    <span>از {toJalaliDisplay(course.startDate)} تا {toJalaliDisplay(course.endDate)}</span>
                  </div>
                </div>

                <div className="mt-6 border-t border-gray-100 pt-4 dark:border-dark-border">
                  <Link
                    to={`/teacher/exams?courseId=${course.id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-primary-700"
                  >
                    <ClipboardDocumentListIcon className="size-4" />
                    {t("teacher.courses.manageExams")}
                    <ArrowRightIcon className="size-3 rtl:rotate-180" />
                  </Link>
                </div>
              </Card>
            ))}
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
          </>
        )}
      </div>
    </Page>
  );
}
