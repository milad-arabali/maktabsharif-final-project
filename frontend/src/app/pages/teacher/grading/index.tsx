import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import {
  AcademicCapIcon,
  ArrowPathIcon,
  CheckBadgeIcon,
  CheckCircleIcon,
  ClipboardDocumentCheckIcon,
  ClockIcon,
  DocumentMagnifyingGlassIcon,
  XCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { Pagination } from "@/components/shared/Pagination";
import { Button, Card, Spinner } from "@/components/ui";
import { toast } from "sonner";
import { Course } from "@/types/course.types";
import { Exam } from "@/types/exam.types";
import {
  ExamSubmissionSummary,
  GradeScoreItem,
  SubmissionDetail,
} from "@/types/grading.types";
import { teacherService } from "@/services/teacher.service";

const gradingSchema = yup.object().shape({
  scores: yup.object().default({}),
});

type GradingFormValues = {
  scores: Record<string, string>;
};

export default function TeacherGradingPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramCourseId = searchParams.get("courseId") || "";
  const paramExamId = searchParams.get("examId") || "";

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(paramCourseId);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>(paramExamId);

  const [submissions, setSubmissions] = useState<ExamSubmissionSummary[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [selectedDetail, setSelectedDetail] = useState<SubmissionDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [savingGrades, setSavingGrades] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);

  const {
    register: registerGrade,
    handleSubmit: handleGradeSubmit,
    reset: resetGradeForm,
  } = useForm<GradingFormValues>({
    resolver: yupResolver(gradingSchema) as any,
    defaultValues: { scores: {} },
  });

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const res = await teacherService.getMyCourses({ page: 0, size: 100 });
        setCourses(res.content);
        if (!selectedCourseId && res.content.length > 0) {
          const firstId = String(res.content[0].id);
          setSelectedCourseId(firstId);
          setSearchParams((prev) => {
            prev.set("courseId", firstId);
            return prev;
          });
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "خطا در دریافت دوره‌های استاد");
      }
    };
    loadCourses();
  }, []);

  useEffect(() => {
    if (!selectedCourseId) return;
    const loadExams = async () => {
      try {
        const examRes = await teacherService.getCourseExams(selectedCourseId, { page: 0, size: 100 });
        const list = examRes.content;
        setExams(list);
        if (list.length > 0) {
          const valid = list.some((e) => String(e.id) === selectedExamId);
          if (!valid) {
            const firstExamId = String(list[0].id);
            setSelectedExamId(firstExamId);
            setSearchParams({ courseId: selectedCourseId, examId: firstExamId });
          }
        } else {
          setSelectedExamId("");
          setSubmissions([]);
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "خطا در بارگذاری آزمون‌های دوره");
      }
    };
    loadExams();
  }, [selectedCourseId]);

  useEffect(() => {
    if (selectedExamId) {
      fetchSubmissions(selectedExamId, page, size);
    }
  }, [selectedExamId, page, size]);

  const fetchSubmissions = async (examId: string, targetPage = page, targetSize = size) => {
    setLoadingSubmissions(true);
    setError(null);
    try {
      const res = await teacherService.getExamSubmissions(examId, { page: targetPage, size: targetSize });
      setSubmissions(res.content);
      setTotalElements(res.totalElements);
      setTotalPages(res.totalPages);
      setPage(res.page);
    } catch (err: any) {
      setError(err?.response?.data?.message || "خطا در دریافت لیست شرکت‌کنندگان آزمون");
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const openGradingModal = async (submissionId: number) => {
    setLoadingDetail(true);
    setGradeError(null);
    try {
      const detail = await teacherService.getSubmissionDetail(submissionId);
      setSelectedDetail(detail);
      const initial: Record<string, string> = {};
      detail.answers.forEach((ans) => {
        if (ans.questionType === "DESCRIPTIVE") {
          initial[String(ans.examQuestionId)] =
            ans.earnedScore !== null && ans.earnedScore !== undefined
              ? String(ans.earnedScore)
              : "";
        }
      });
      resetGradeForm({ scores: initial });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "خطا در دریافت پاسخ‌های دانشجو");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSaveGrades = async (data: GradingFormValues) => {
    if (!selectedDetail) return;
    setGradeError(null);

    const items: GradeScoreItem[] = [];
    for (const ans of selectedDetail.answers) {
      if (ans.questionType === "DESCRIPTIVE") {
        const raw = data.scores?.[String(ans.examQuestionId)];
        if (raw === "" || raw === undefined) {

          if (!ans.descriptiveAnswer || !ans.descriptiveAnswer.trim()) {
            items.push({ examQuestionId: ans.examQuestionId, score: 0 });
            continue;
          }
          setGradeError(`لطفاً نمره سوال «${ans.questionTitle}» را وارد کنید.`);
          return;
        }
        const num = Number(raw);
        if (Number.isNaN(num) || num < 0) {
          setGradeError(`نمره سوال «${ans.questionTitle}» نمی‌تواند منفی باشد.`);
          return;
        }
        if (num > ans.defaultScore) {
          setGradeError(
            `نمره سوال «${ans.questionTitle}» (${num}) نباید از سقف نمره آن (${ans.defaultScore}) بیشتر باشد!`
          );
          return;
        }
        items.push({ examQuestionId: ans.examQuestionId, score: num });
      }
    }

    if (items.length === 0) {
      setSelectedDetail(null);
      return;
    }

    setSavingGrades(true);
    try {
      const updated = await teacherService.gradeSubmission(selectedDetail.submissionId, items);
      setSelectedDetail(updated);
      await fetchSubmissions(selectedExamId);
      setSelectedDetail(null);
    } catch (err: any) {
      setGradeError(err?.response?.data?.message || "خطا در ثبت نمرات");
    } finally {
      setSavingGrades(false);
    }
  };

  const gradedCount = submissions.filter((s) => s.graded).length;
  const finishedCount = submissions.filter((s) => s.status !== "IN_PROGRESS").length;
  const maxExamScore = submissions[0]?.maxExamScore ?? 0;

  return (
    <Page title={t("teacher.grading.title")}>
      <div className="transition-content px-(--margin-x) pb-8 pt-5">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Link to="/teacher/courses" className="hover:text-primary-600 flex items-center gap-1">
                <AcademicCapIcon className="size-4" />
                {t("nav.teacher.courses")}
              </Link>
              <span>/</span>
              {selectedCourseId && (
                <>
                  <Link to={`/teacher/exams?courseId=${selectedCourseId}`} className="hover:text-primary-600">
                    {t("nav.teacher.exams")}
                  </Link>
                  <span>/</span>
                </>
              )}
              <span className="font-medium text-gray-800 dark:text-gray-200">{t("nav.teacher.grading")}</span>
            </div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <ClipboardDocumentCheckIcon className="size-6 text-primary-600 dark:text-primary-400" />
              {t("teacher.grading.title")}
            </h1>
          </div>

          {selectedExamId && (
            <Button
              variant="outlined"
              onClick={() => fetchSubmissions(selectedExamId)}
              className="flex items-center gap-1.5 self-start sm:self-auto"
            >
              <ArrowPathIcon className="size-4" />
              {t("common.refresh")}
            </Button>
          )}
        </div>

        <Card className="mt-5 p-4 rounded-xl border border-gray-200 dark:border-dark-600 dark:bg-dark-700">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                انتخاب دوره
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => {
                  setSelectedCourseId(e.target.value);
                  setSelectedExamId("");
                  setSearchParams({ courseId: e.target.value });
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-200"
              >
                {courses.length === 0 && <option value="">دوره‌ای یافت نشد</option>}
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.courseCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                انتخاب آزمون
              </label>
              <select
                value={selectedExamId}
                onChange={(e) => {
                  setSelectedExamId(e.target.value);
                  setSearchParams({ courseId: selectedCourseId, examId: e.target.value });
                }}
                disabled={exams.length === 0}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-200"
              >
                {exams.length === 0 && <option value="">آزمونی یافت نشد</option>}
                {exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.title} ({ex.durationMinutes} دقیقه)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {selectedExamId && !loadingSubmissions && (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Card className="p-4 rounded-xl border border-gray-200 dark:border-dark-600">
              <span className="text-xs text-gray-500">کل شرکت‌کنندگان</span>
              <p className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">{submissions.length} نفر</p>
            </Card>
            <Card className="p-4 rounded-xl border border-gray-200 dark:border-dark-600">
              <span className="text-xs text-gray-500">آزمون‌های پایان‌یافته</span>
              <p className="mt-1 text-xl font-bold text-primary-600">{finishedCount} نفر</p>
            </Card>
            <Card className="p-4 rounded-xl border border-gray-200 dark:border-dark-600">
              <span className="text-xs text-gray-500">تصحیح کامل شده</span>
              <p className="mt-1 text-xl font-bold text-emerald-600">{gradedCount} نفر</p>
            </Card>
            <Card className="p-4 rounded-xl border border-gray-200 dark:border-dark-600">
              <span className="text-xs text-gray-500">سقف نمره آزمون</span>
              <p className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">{maxExamScore} نمره</p>
            </Card>
          </div>
        )}

        {loadingSubmissions ? (
          <div className="mt-12 flex justify-center">
            <Spinner className="size-8 text-primary-600" />
          </div>
        ) : !selectedExamId ? (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-dark-600">
            <p className="text-sm text-gray-500">لطفاً یک آزمون را انتخاب کنید.</p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-dark-600">
            <DocumentMagnifyingGlassIcon className="mx-auto size-12 text-gray-400" />
            <h3 className="mt-3 text-base font-medium text-gray-800 dark:text-gray-200">
              هنوز هیچ دانشجویی در این آزمون شرکت نکرده است
            </h3>
          </div>
        ) : (
          <>
          <Card className="mt-6 overflow-hidden rounded-xl border border-gray-200 dark:border-dark-600">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-gray-50 text-xs text-gray-600 dark:bg-dark-700/40 dark:text-gray-300">
                  <tr>
                    <th className="px-4 py-3 font-semibold">دانشجو</th>
                    <th className="px-4 py-3 font-semibold">کد ملی</th>
                    <th className="px-4 py-3 font-semibold">وضعیت آزمون</th>
                    <th className="px-4 py-3 font-semibold">نمره کل</th>
                    <th className="px-4 py-3 font-semibold">وضعیت تصحیح</th>
                    <th className="px-4 py-3 font-semibold text-left">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-dark-600">
                  {submissions.map((sub) => {
                    const isFinished = sub.status !== "IN_PROGRESS";
                    return (
                      <tr key={sub.submissionId} className="hover:bg-gray-50/70 dark:hover:bg-dark-700/20">
                        <td className="px-4 py-3.5 font-semibold text-gray-900 dark:text-gray-100">
                          {sub.studentName}
                          <span className="block text-[11px] font-normal text-gray-400">
                            @{sub.studentUsername}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-gray-600 dark:text-gray-300">
                          {sub.studentNationalCode}
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          {sub.status === "SUBMITTED" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                              <CheckCircleIcon className="size-3.5" />
                              ارسال شده
                            </span>
                          )}
                          {sub.status === "TIMED_OUT" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                              <ClockIcon className="size-3.5" />
                              پایان زمان
                            </span>
                          )}
                          {sub.status === "IN_PROGRESS" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                              در حال برگزاری
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-gray-900 dark:text-gray-100">
                          {isFinished ? `${sub.totalScore ?? 0} از ${sub.maxExamScore}` : "-"}
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          {!isFinished ? (
                            <span className="text-gray-400">در انتظار اتمام</span>
                          ) : sub.graded ? (
                            <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold dark:text-emerald-400">
                              <CheckBadgeIcon className="size-4" />
                              تصحیح کامل
                            </span>
                          ) : (
                            <span className="text-amber-600 font-semibold dark:text-amber-400">
                              نیاز به نمره‌دهی تشریحی
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-left">
                          <Button
                            size="sm"
                            variant={sub.graded ? "outlined" : "filled"}
                            color={sub.graded ? undefined : "primary"}
                            disabled={!isFinished || loadingDetail}
                            onClick={() => openGradingModal(sub.submissionId)}
                          >
                            {sub.graded ? "مشاهده / ویرایش نمره" : "نمره‌دهی"}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
          <Pagination
            page={page}
            size={size}
            totalElements={totalElements}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
            onSizeChange={(s) => {
              setSize(s);
              setPage(0);
            }}
          />
          </>
        )}

        {selectedDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
            <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl dark:bg-dark-700 border dark:border-dark-600 my-8">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-dark-600">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    برگه آزمون: {selectedDetail.studentName}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {selectedDetail.examTitle} | نمره فعلی: {selectedDetail.totalScore ?? 0} از{" "}
                    {selectedDetail.maxExamScore}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedDetail(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="size-5" />
                </button>
              </div>

              {gradeError && (
                <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  {gradeError}
                </div>
              )}

              <form onSubmit={handleGradeSubmit(handleSaveGrades)}>
                <div className="mt-4 max-h-[60vh] overflow-y-auto space-y-4 pr-1">
                  {selectedDetail.answers.map((ans, idx) => (
                    <div
                      key={ans.examQuestionId}
                      className="rounded-xl border border-gray-200 p-4 dark:border-dark-600"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex size-6 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-700 dark:bg-dark-600 dark:text-gray-200">
                            {idx + 1}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                              ans.questionType === "MULTIPLE_CHOICE"
                                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                            }`}
                          >
                            {ans.questionType === "MULTIPLE_CHOICE" ? "تستی (خودکار)" : "تشریحی"}
                          </span>
                          <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            {ans.questionTitle}
                          </h4>
                        </div>
                        <span className="text-xs font-semibold text-gray-500">
                          سقف نمره: {ans.defaultScore}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-gray-700 dark:text-gray-300 whitespace-pre-line">
                        {ans.questionContent}
                      </p>

                      {ans.questionType === "MULTIPLE_CHOICE" ? (
                        <div className="mt-3 rounded-lg bg-gray-50 p-3 text-xs space-y-1.5 dark:bg-dark-700/40">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">پاسخ دانشجو:</span>
                            {ans.selectedOptionText ? (
                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${
                                  ans.isCorrectOption ? "text-emerald-600" : "text-red-600"
                                }`}
                              >
                                {ans.isCorrectOption ? (
                                  <CheckCircleIcon className="size-4" />
                                ) : (
                                  <XCircleIcon className="size-4" />
                                )}
                                {ans.selectedOptionText}
                              </span>
                            ) : (
                              <span className="text-gray-400">بدون پاسخ</span>
                            )}
                          </div>
                          {!ans.isCorrectOption && ans.correctOptionText && (
                            <div className="text-emerald-700 dark:text-emerald-400">
                              پاسخ صحیح: {ans.correctOptionText}
                            </div>
                          )}
                          <div className="font-bold text-gray-800 dark:text-gray-200 pt-1">
                            نمره محاسبه‌شده: {ans.earnedScore ?? 0} از {ans.defaultScore}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 space-y-3">
                          <div className="rounded-lg bg-gray-50 p-3 text-xs dark:bg-dark-700/40">
                            <span className="block font-semibold text-gray-600 dark:text-gray-300 mb-1">
                              پاسخ تشریحی دانشجو:
                            </span>
                            {ans.descriptiveAnswer && ans.descriptiveAnswer.trim() ? (
                              <p className="text-gray-800 dark:text-gray-200 whitespace-pre-line">
                                {ans.descriptiveAnswer}
                              </p>
                            ) : (
                              <p className="text-gray-400 italic">دانشجو پاسخی ثبت نکرده است (نمره ۰)</p>
                            )}
                          </div>

                          {ans.sampleAnswer && (
                            <div className="rounded-lg bg-emerald-50/50 p-2.5 text-[11px] text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300">
                              <span className="font-semibold">پاسخ نمونه: </span>
                              <div
                                className="mt-1 [&_p]:mb-1 [&_ul]:list-disc [&_ul]:pr-5 [&_ol]:list-decimal [&_ol]:pr-5"
                                dangerouslySetInnerHTML={{ __html: ans.sampleAnswer }}
                              />
                            </div>
                          )}

                          <div className="flex items-center gap-3">
                            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                              نمره استاد (حداکثر {ans.defaultScore}):
                            </label>
                            <input
                              type="number"
                              step="0.25"
                              min="0"
                              max={ans.defaultScore}
                              placeholder="0"
                              {...registerGrade(`scores.${ans.examQuestionId}`)}
                              className="w-24 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-800 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-200"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-end gap-3 border-t border-gray-100 pt-4 dark:border-dark-600">
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() => setSelectedDetail(null)}
                    disabled={savingGrades}
                  >
                    بستن
                  </Button>
                  <Button type="submit" color="primary" disabled={savingGrades}>
                    {savingGrades ? "در حال ثبت..." : "ثبت نهایی نمرات"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Page>
  );
}
