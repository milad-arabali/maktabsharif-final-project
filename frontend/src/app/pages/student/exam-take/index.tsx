import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  PaperAirplaneIcon,
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button, Card, Spinner } from "@/components/ui";
import {
  ExamSession,
  StudentExamSummary,
  StudentQuestion,
} from "@/types/student-exam.types";
import { studentService } from "@/services/student.service";

export default function StudentExamTakePage() {
  const { id } = useParams<{ id: string }>();

  const [session, setSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<StudentQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<StudentExamSummary | null>(null);
  const [confirmSubmitMsg, setConfirmSubmitMsg] = useState<string | null>(null);

  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSubmittedRef = useRef(false);
  const startedExamIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!id) return;
    if (startedExamIdRef.current === id) return;
    startedExamIdRef.current = id;

    const initExam = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await studentService.startOrResumeExam(id);
        setSession(data);
        setQuestions(data.questions || []);
        setRemainingSeconds(data.remainingSeconds);
      } catch (err: any) {
        setError(
          err?.response?.data?.message ||
            "امکان ورود به آزمون وجود ندارد. ممکن است قبلاً در این آزمون شرکت کرده باشید یا زمان آن به پایان رسیده باشد."
        );
      } finally {
        setLoading(false);
      }
    };
    initExam();

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [id]);

  useEffect(() => {
    if (!session || submittedResult || loading) return;

    if (remainingSeconds <= 0) {
      if (!autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        handleSubmitExam(true);
      }
      return;
    }

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [session, submittedResult, loading, remainingSeconds === 0]);

  const formatTime = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(s)}` : `${pad(mins)}:${pad(s)}`;
  };

  const persistAnswer = async (q: StudentQuestion) => {
    if (!id || submittedResult) return;
    setSavingStatus("saving");
    try {
      await studentService.saveAnswer(id, {
        examQuestionId: q.examQuestionId,
        selectedOptionId: q.type === "MULTIPLE_CHOICE" ? q.selectedOptionId : null,
        descriptiveAnswer: q.type === "DESCRIPTIVE" ? q.descriptiveAnswer : null,
      });
      setSavingStatus("saved");
    } catch {
      setSavingStatus("error");
    }
  };

  const handleSelectOption = (optionId: number) => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    const updated = questions.map((q, idx) =>
      idx === currentIndex ? { ...q, selectedOptionId: optionId } : q
    );
    setQuestions(updated);
    persistAnswer({ ...currentQ, selectedOptionId: optionId });
  };

  const handleDescriptiveChange = (text: string) => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    const updated = questions.map((q, idx) =>
      idx === currentIndex ? { ...q, descriptiveAnswer: text } : q
    );
    setQuestions(updated);

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = setTimeout(() => {
      persistAnswer({ ...currentQ, descriptiveAnswer: text });
    }, 800);
  };

  const handleNavigate = (targetIndex: number) => {
    const currentQ = questions[currentIndex];
    if (currentQ && currentQ.type === "DESCRIPTIVE") {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      persistAnswer(currentQ);
    }
    setCurrentIndex(targetIndex);
  };

  const handleSubmitExam = async (isAuto = false, confirmed = false) => {
    if (!id || submitting || submittedResult) return;

    if (!isAuto && !confirmed) {
      const unansweredCount = questions.filter((q) =>
        q.type === "MULTIPLE_CHOICE"
          ? !q.selectedOptionId
          : !q.descriptiveAnswer || !q.descriptiveAnswer.trim()
      ).length;

      const msg =
        unansweredCount > 0
          ? `شما به ${unansweredCount} سوال پاسخ نداده‌اید (بدون نمره منفی). آیا از ارسال نهایی آزمون مطمئن هستید؟`
          : "آیا از ارسال نهایی و پایان آزمون مطمئن هستید؟";

      setConfirmSubmitMsg(msg);
      return;
    }

    setConfirmSubmitMsg(null);
    setSubmitting(true);
    try {

      const currentQ = questions[currentIndex];
      if (currentQ && currentQ.type === "DESCRIPTIVE") {
        await persistAnswer(currentQ);
      }

      const result = await studentService.submitExam(id);
      setSubmittedResult(result);
    } catch (err: any) {
      setError(err?.response?.data?.message || "خطا در ثبت نهایی آزمون");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Page title="در حال آماده‌سازی آزمون...">
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
          <Spinner className="size-10 text-primary-600" />
          <p className="text-sm text-gray-500">در حال بارگذاری جلسه آزمون...</p>
        </div>
      </Page>
    );
  }

  if (error) {
    return (
      <Page title="خطا در ورود به آزمون">
        <div className="transition-content px-(--margin-x) py-12">
          <Card className="mx-auto max-w-lg rounded-2xl border border-red-200 p-8 text-center dark:border-red-900/50">
            <ExclamationTriangleIcon className="mx-auto size-12 text-red-500" />
            <h2 className="mt-4 text-lg font-bold text-gray-900 dark:text-gray-100">
              امکان شرکت در آزمون وجود ندارد
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{error}</p>
            <div className="mt-6">
              <Link to="/student/courses">
                <Button color="primary">بازگشت به دوره‌های من</Button>
              </Link>
            </div>
          </Card>
        </div>
      </Page>
    );
  }

  if (submittedResult) {
    return (
      <Page title="ثبت نهایی آزمون">
        <div className="transition-content px-(--margin-x) py-12">
          <Card className="mx-auto max-w-lg rounded-2xl border border-emerald-200 p-8 text-center dark:border-emerald-900/50">
            <CheckCircleIcon className="mx-auto size-14 text-emerald-600" />
            <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-100">
              آزمون شما با موفقیت ثبت شد
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              آزمون «{submittedResult.title}» به پایان رسید و پاسخ‌های شما ثبت گردید.
            </p>

            <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm dark:bg-dark-700/40 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">وضعیت:</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {submittedResult.attemptStatus === "TIMED_OUT" ? "پایان زمان آزمون" : "ثبت نهایی توسط دانشجو"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">سقف نمره آزمون:</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {submittedResult.totalScore} نمره
                </span>
              </div>
              {submittedResult.graded ? (
                <div className="flex justify-between border-t border-gray-200 pt-2 dark:border-dark-600">
                  <span className="text-gray-600 font-semibold">نمره نهایی شما:</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                    {submittedResult.earnedScore} از {submittedResult.totalScore}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-amber-600 dark:text-amber-400 pt-1">
                  این آزمون دارای سوال تشریحی است و نمره نهایی پس از تصحیح استاد اعلام خواهد شد.
                </p>
              )}
            </div>

            <div className="mt-6">
              <Link to="/student/courses">
                <Button color="primary" className="w-full">
                  بازگشت به دوره‌های من
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </Page>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const isTimeLow = remainingSeconds <= 60;

  return (
    <Page title={session?.examTitle || "برگزاری آزمون"}>
      <div className="transition-content px-(--margin-x) pb-10 pt-5">

        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-dark-600 dark:bg-dark-700">
          <div>
            <span className="text-xs text-primary-600 font-semibold dark:text-primary-400">
              {session?.courseTitle}
            </span>
            <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {session?.examTitle}
            </h1>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              سوال {currentIndex + 1} از {questions.length} (
              {currentQuestion?.type === "MULTIPLE_CHOICE" ? "چند گزینه‌ای" : "تشریحی"}) | نمره سوال:{" "}
              {currentQuestion?.defaultScore}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[11px] text-gray-400">
              {savingStatus === "saving" && "در حال ذخیره موقت..."}
              {savingStatus === "saved" && "پاسخ ذخیره شد ✓"}
              {savingStatus === "error" && "خطا در ذخیره موقت"}
            </span>

            <div
              className={`flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-base font-bold ${
                isTimeLow
                  ? "animate-pulse bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400"
                  : "bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300"
              }`}
            >
              <ClockIcon className="size-5" />
              <span dir="ltr">{formatTime(remainingSeconds)}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {questions.map((q, idx) => {
            const answered =
              q.type === "MULTIPLE_CHOICE"
                ? Boolean(q.selectedOptionId)
                : Boolean(q.descriptiveAnswer && q.descriptiveAnswer.trim());
            const isCurrent = idx === currentIndex;

            return (
              <button
                key={q.examQuestionId}
                type="button"
                onClick={() => handleNavigate(idx)}
                className={`flex size-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                  isCurrent
                    ? "border-primary-600 bg-primary-600 text-white shadow-xs"
                    : answered
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-300"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {currentQuestion && (
          <Card className="mt-5 rounded-xl border border-gray-200 p-6 shadow-xs dark:border-dark-600 dark:bg-dark-700">
            <div
              className="text-base font-semibold leading-relaxed text-gray-900 dark:text-gray-100 [&_p]:mb-1.5 [&_ul]:list-disc [&_ul]:pr-5 [&_ol]:list-decimal [&_ol]:pr-5"
              dangerouslySetInnerHTML={{ __html: currentQuestion.content }}
            />

            {currentQuestion.type === "MULTIPLE_CHOICE" && currentQuestion.options ? (
              <div className="mt-6 space-y-3">
                {currentQuestion.options.map((opt) => {
                  const isSelected = currentQuestion.selectedOptionId === opt.id;
                  return (
                    <label
                      key={opt.id}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-all ${
                        isSelected
                          ? "border-primary-600 bg-primary-50/70 dark:border-primary-500 dark:bg-primary-950/30"
                          : "border-gray-200 hover:bg-gray-50 dark:border-dark-600 dark:hover:bg-dark-800/60"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${currentQuestion.examQuestionId}`}
                        checked={isSelected}
                        onChange={() => handleSelectOption(opt.id)}
                        className="size-4 accent-primary-600"
                      />
                      <span className="text-sm text-gray-800 dark:text-gray-200">{opt.text}</span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6">
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                  پاسخ تشریحی شما:
                </label>
                <textarea
                  rows={6}
                  placeholder="پاسخ خود را اینجا بنویسید (به صورت خودکار ذخیره موقت می‌شود)..."
                  value={currentQuestion.descriptiveAnswer || ""}
                  onChange={(e) => handleDescriptiveChange(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 p-3.5 text-sm text-gray-800 focus:border-primary-500 focus:outline-hidden dark:border-dark-600 dark:bg-dark-700 dark:text-gray-200"
                />
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5 dark:border-dark-600">
              <Button
                variant="outlined"
                disabled={currentIndex === 0}
                onClick={() => handleNavigate(currentIndex - 1)}
                className="flex items-center gap-1.5"
              >
                <ArrowRightIcon className="size-4" />
                سوال قبلی
              </Button>

              <div className="flex items-center gap-2">
                {!isLastQuestion && (
                  <Button
                    color="primary"
                    onClick={() => handleNavigate(currentIndex + 1)}
                    className="flex items-center gap-1.5"
                  >
                    سوال بعدی
                    <ArrowLeftIcon className="size-4" />
                  </Button>
                )}

                <Button
                  color="success"
                  disabled={submitting}
                  onClick={() => handleSubmitExam(false)}
                  className="flex items-center gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <PaperAirplaneIcon className="size-4" />
                  {submitting ? "در حال ارسال..." : "ارسال و پایان آزمون"}
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(confirmSubmitMsg)}
        title="ارسال و پایان آزمون"
        message={confirmSubmitMsg || ""}
        confirmLabel="بله، ارسال شود"
        variant="primary"
        loading={submitting}
        onConfirm={() => handleSubmitExam(false, true)}
        onCancel={() => setConfirmSubmitMsg(null)}
      />
    </Page>
  );
}
