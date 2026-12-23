import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import {
  AcademicCapIcon,
  BookOpenIcon,
  CalendarIcon,
  CheckBadgeIcon,
  ClockIcon,
  PlayIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { Pagination } from "@/components/shared/Pagination";
import { toJalaliDisplay } from "@/utils/jalali";
import { Button, Card, Spinner } from "@/components/ui";
import { Course } from "@/types/course.types";
import { StudentExamSummary } from "@/types/student-exam.types";
import { studentService } from "@/services/student.service";

export default function StudentCoursesPage() {
  const { t } = useTranslation();
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursePage, setCoursePage] = useState(0);
  const [courseSize, setCourseSize] = useState(5);
  const [courseTotalElements, setCourseTotalElements] = useState(0);
  const [courseTotalPages, setCourseTotalPages] = useState(0);

  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [exams, setExams] = useState<StudentExamSummary[]>([]);
  const [examPage, setExamPage] = useState(0);
  const [examSize, setExamSize] = useState(5);
  const [examTotalElements, setExamTotalElements] = useState(0);
  const [examTotalPages, setExamTotalPages] = useState(0);

  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingExams, setLoadingExams] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = async (targetPage = coursePage, targetSize = courseSize) => {
    setLoadingCourses(true);
    setError(null);
    try {
      const res = await studentService.getMyCourses({ page: targetPage, size: targetSize });
      setCourses(res.content);
      setCourseTotalElements(res.totalElements);
      setCourseTotalPages(res.totalPages);
      setCoursePage(res.page);
      if (res.content.length > 0) {
        const firstId = res.content[0].id;
        setSelectedCourseId(firstId);
        setExamPage(0);
        fetchCourseExams(firstId, 0, examSize);
      } else {
        setSelectedCourseId(null);
        setExams([]);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "خطا در دریافت دوره‌های دانشجو");
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchCourseExams = async (courseId: number, targetPage = examPage, targetSize = examSize) => {
    setLoadingExams(true);
    try {
      const res = await studentService.getCourseExams(courseId, { page: targetPage, size: targetSize });
      setExams(res.content);
      setExamTotalElements(res.totalElements);
      setExamTotalPages(res.totalPages);
      setExamPage(res.page);
    } catch (err: any) {
      setError(err?.response?.data?.message || "خطا در دریافت لیست آزمون‌های دوره");
    } finally {
      setLoadingExams(false);
    }
  };

  useEffect(() => {
    fetchCourses(coursePage, courseSize);
  }, [coursePage, courseSize]);

  const handleSelectCourse = (courseId: number) => {
    setSelectedCourseId(courseId);
    setExamPage(0);
    fetchCourseExams(courseId, 0, examSize);
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);
  const currentExams = exams;

  return (
    <Page title={t("student.courses.title")}>
      <div className="transition-content px-(--margin-x) pb-8 pt-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <AcademicCapIcon className="size-6 text-primary-600 dark:text-primary-400" />
              {t("student.courses.title")}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t("student.courses.subtitle")}
            </p>
          </div>
          <Button variant="outlined" onClick={() => fetchCourses(coursePage, courseSize)} className="self-start sm:self-auto">
            {t("common.refresh")}
          </Button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {loadingCourses ? (
          <div className="mt-12 flex justify-center">
            <Spinner className="size-8 text-primary-600" />
          </div>
        ) : courses.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-dark-border">
            <BookOpenIcon className="mx-auto size-12 text-gray-400" />
            <h3 className="mt-4 text-base font-medium text-gray-800 dark:text-gray-200">
              شما هنوز در هیچ دوره‌ای ثبت‌نام نشده‌اید
            </h3>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              پس از افزودن شما به دوره‌ها توسط مدیر سامانه، دوره‌ها و آزمون‌ها در اینجا نمایش داده می‌شوند.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">

            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300">
                {t("student.courses.enrolledCourses")} ({courseTotalElements})
              </h2>
              {courses.map((course) => {
                const isSelected = course.id === selectedCourseId;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => handleSelectCourse(course.id)}
                    className={`w-full text-right rounded-xl border p-4 transition-all ${
                      isSelected
                        ? "border-primary-600 bg-primary-50/70 shadow-xs dark:border-primary-500 dark:bg-primary-950/30"
                        : "border-gray-200 bg-white hover:border-primary-300 dark:border-dark-border dark:bg-dark-card"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-primary-100 px-2 py-0.5 text-[11px] font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                        {course.courseCode}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-gray-400">
                        <CalendarIcon className="size-3.5" />
                        {toJalaliDisplay(course.startDate)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-gray-900 dark:text-gray-100">
                      {course.title}
                    </h3>
                    {course.teacher && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                        <UserIcon className="size-3.5" />
                        استاد: {course.teacher.firstName} {course.teacher.lastName}
                      </p>
                    )}
                  </button>
                );
              })}
              <Pagination
                page={coursePage}
                size={courseSize}
                totalElements={courseTotalElements}
                totalPages={courseTotalPages}
                pageSizeOptions={[5, 10, 20]}
                onPageChange={(p) => setCoursePage(p)}
                onSizeChange={(s) => {
                  setCourseSize(s);
                  setCoursePage(0);
                }}
              />
            </div>

            <div className="lg:col-span-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300">
                  {t("student.courses.courseExams")} {selectedCourse?.title || "..."}
                </h2>
              </div>

              {loadingExams ? (
                <div className="mt-10 flex justify-center">
                  <Spinner className="size-7 text-primary-600" />
                </div>
              ) : currentExams.length === 0 ? (
                <Card className="rounded-xl border border-dashed border-gray-200 p-10 text-center dark:border-dark-border">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    هنوز آزمونی برای این دوره تعریف نشده است.
                  </p>
                </Card>
              ) : (
                <>
                <div className="space-y-4">
                  {currentExams.map((exam) => {
                    const alreadyDone =
                      exam.attemptStatus === "SUBMITTED" || exam.attemptStatus === "TIMED_OUT";
                    const inProgress = exam.attemptStatus === "IN_PROGRESS";

                    return (
                      <Card
                        key={exam.id}
                        className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-dark-border dark:bg-dark-card"
                      >
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                              {exam.title}
                            </h3>
                            {alreadyDone && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                                <CheckBadgeIcon className="size-3.5" />
                                شرکت کرده‌اید
                              </span>
                            )}
                            {inProgress && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                                <ClockIcon className="size-3.5" />
                                در حال برگزاری
                              </span>
                            )}
                          </div>

                          {exam.description && (
                            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                              {exam.description}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-1">
                              <ClockIcon className="size-3.5" />
                              مدت: {exam.durationMinutes} دقیقه
                            </span>
                            <span>تعداد سوالات: {exam.questionCount} سوال</span>
                            <span>سقف نمره: {exam.totalScore}</span>
                            {alreadyDone && exam.graded && exam.earnedScore !== null && exam.earnedScore !== undefined && (
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                نمره شما: {exam.earnedScore} از {exam.totalScore}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="shrink-0">
                          {alreadyDone ? (
                            <Button variant="outlined" disabled className="cursor-not-allowed opacity-60">
                              {t("student.courses.finishedExam")}
                            </Button>
                          ) : exam.questionCount === 0 ? (
                            <Button variant="outlined" disabled className="cursor-not-allowed opacity-60">
                              {t("student.courses.noQuestions")}
                            </Button>
                          ) : (
                            <Link
                              to={`/student/exam/${exam.id}`}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors ${
                                inProgress
                                  ? "bg-amber-600 hover:bg-amber-700"
                                  : "bg-emerald-600 hover:bg-emerald-700"
                              }`}
                            >
                              <PlayIcon className="size-4" />
                              {inProgress ? t("student.courses.resumeExam") : t("student.courses.startExam")}
                            </Link>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
                <Pagination
                  page={examPage}
                  size={examSize}
                  totalElements={examTotalElements}
                  totalPages={examTotalPages}
                  pageSizeOptions={[5, 10, 20]}
                  onPageChange={(p) => {
                    setExamPage(p);
                    if (selectedCourseId) fetchCourseExams(selectedCourseId, p, examSize);
                  }}
                  onSizeChange={(s) => {
                    setExamSize(s);
                    setExamPage(0);
                    if (selectedCourseId) fetchCourseExams(selectedCourseId, 0, s);
                  }}
                />
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </Page>
  );
}
