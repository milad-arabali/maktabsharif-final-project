import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import {
  AcademicCapIcon,
  ArchiveBoxIcon,
  CheckCircleIcon,
  ClipboardDocumentListIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Pagination } from "@/components/shared/Pagination";
import { RichTextEditor } from "@/components/shared/form/TextEditor/RichTextEditor";
import { Button, Card, Input, Spinner } from "@/components/ui";
import { toast } from "sonner";
import { Course } from "@/types/course.types";
import { Exam } from "@/types/exam.types";
import {
  ExamQuestionItem,
  ExamQuestionsSummary,
  Question,
  QuestionOption,
  QuestionPayload,
  QuestionType,
} from "@/types/question.types";
import { teacherService } from "@/services/teacher.service";

const questionSchema = yup.object().shape({
  type: yup.string().oneOf(["MULTIPLE_CHOICE", "DESCRIPTIVE"]).required(),
  title: yup.string().trim().max(150, "عنوان سوال حداکثر ۱۵۰ کاراکتر می‌تواند باشد").required("عنوان کوتاه سوال الزامی است"),
  content: yup.string().trim().max(3000, "صورت سوال حداکثر ۳۰۰۰ کاراکتر می‌تواند باشد").required("صورت سوال الزامی است"),
  defaultScore: yup
    .number()
    .typeError("نمره پیش‌فرض باید عدد باشد")
    .positive("نمره پیش‌فرض باید بیشتر از صفر باشد")
    .default(1),
  sampleAnswer: yup.string().max(3000, "پاسخ نمونه حداکثر ۳۰۰۰ کاراکتر می‌تواند باشد").optional().default(""),
});

type QuestionFormValues = yup.InferType<typeof questionSchema>;

export default function TeacherQuestionBankPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramCourseId = searchParams.get("courseId") || "";
  const paramExamId = searchParams.get("examId") || "";

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(paramCourseId);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>(paramExamId);
  const [activeTab, setActiveTab] = useState<"exam" | "bank">(paramExamId ? "exam" : "bank");

  const [examSummary, setExamSummary] = useState<ExamQuestionsSummary | null>(null);
  const [loadingExamQuestions, setLoadingExamQuestions] = useState(false);
  const [scoreEdits, setScoreEdits] = useState<Record<number, string>>({});
  const [savingScoreId, setSavingScoreId] = useState<number | null>(null);

  const [bankQuestions, setBankQuestions] = useState<Question[]>([]);
  const [loadingBank, setLoadingBank] = useState(false);
  const [bankSearch, setBankSearch] = useState("");
  const [bankTypeFilter, setBankTypeFilter] = useState<"" | QuestionType>("");
  const [bankPage, setBankPage] = useState(0);
  const [bankSize, setBankSize] = useState(10);
  const [bankTotalElements, setBankTotalElements] = useState(0);
  const [bankTotalPages, setBankTotalPages] = useState(0);

  const [error, setError] = useState<string | null>(null);

  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [questionModalTarget, setQuestionModalTarget] = useState<"exam" | "bank">("exam");
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [qOptions, setQOptions] = useState<QuestionOption[]>([
    { text: "", isCorrect: true, optionOrder: 0 },
    { text: "", isCorrect: false, optionOrder: 1 },
  ]);
  const [modalError, setModalError] = useState<string | null>(null);

  const {
    control: controlQuestion,
    register: registerQuestion,
    handleSubmit: handleQuestionSubmit,
    reset: resetQuestionForm,
    watch: watchQuestion,
    formState: { errors: questionErrors, isSubmitting: savingQuestion },
  } = useForm<QuestionFormValues>({
    mode: "all",
    resolver: yupResolver(questionSchema),
    defaultValues: {
      type: "MULTIPLE_CHOICE",
      title: "",
      content: "",
      defaultScore: 1,
      sampleAnswer: "",
    },
  });

  const qType = watchQuestion("type") as QuestionType;

  const [isBankPickerOpen, setIsBankPickerOpen] = useState(false);
  const [pickerQuestions, setPickerQuestions] = useState<Question[]>([]);
  const [loadingPicker, setLoadingPicker] = useState(false);
  const [pickerScores, setPickerScores] = useState<Record<number, string>>({});
  const [addingBankQId, setAddingBankQId] = useState<number | null>(null);

  const openBankPicker = async () => {
    setPickerScores({});
    setIsBankPickerOpen(true);
    if (!selectedCourseId) return;
    setLoadingPicker(true);
    try {
      const res = await teacherService.getCourseQuestionBank(selectedCourseId, { page: 0, size: 100 });
      setPickerQuestions(res.content);
    } catch {
      setPickerQuestions(bankQuestions);
    } finally {
      setLoadingPicker(false);
    }
  };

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

    const loadCourseData = async () => {
      try {
        const examRes = await teacherService.getCourseExams(selectedCourseId, { page: 0, size: 100 });
        setExams(examRes.content);

        if (selectedExamId && !examRes.content.some((e) => String(e.id) === selectedExamId)) {
          setSelectedExamId("");
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "خطا در بارگذاری آزمون‌های دوره");
      }
    };

    loadCourseData();
    setBankPage(0);
    fetchBankQuestions(selectedCourseId, undefined, undefined, 0, bankSize);
  }, [selectedCourseId]);

  useEffect(() => {
    if (selectedExamId) {
      fetchExamQuestions(selectedExamId);
      setActiveTab("exam");
    } else {
      setExamSummary(null);
    }
  }, [selectedExamId]);

  const fetchExamQuestions = async (examId: string) => {
    setLoadingExamQuestions(true);
    setError(null);
    try {
      const data = await teacherService.getExamQuestions(examId);
      setExamSummary(data);
      const initialScores: Record<number, string> = {};
      data.questions.forEach((eq) => {
        initialScores[eq.examQuestionId] = String(eq.defaultScore);
      });
      setScoreEdits(initialScores);
    } catch (err: any) {
      setError(err?.response?.data?.message || "خطا در دریافت سوالات آزمون");
    } finally {
      setLoadingExamQuestions(false);
    }
  };

  const fetchBankQuestions = async (
    courseId: string,
    search?: string,
    type?: "" | QuestionType,
    targetPage = bankPage,
    targetSize = bankSize
  ) => {
    if (!courseId) return;
    setLoadingBank(true);
    try {
      const res = await teacherService.getCourseQuestionBank(courseId, {
        search: search !== undefined ? search : bankSearch || undefined,
        type: (type !== undefined ? type : bankTypeFilter) || undefined,
        page: targetPage,
        size: targetSize,
      });
      setBankQuestions(res.content);
      setBankTotalElements(res.totalElements);
      setBankTotalPages(res.totalPages);
      setBankPage(res.page);
    } catch (err: any) {
      setError(err?.response?.data?.message || "خطا در دریافت بانک سوالات دوره");
    } finally {
      setLoadingBank(false);
    }
  };

  const handleCourseSelect = (courseId: string) => {
    setSelectedCourseId(courseId);
    setSelectedExamId("");
    setActiveTab("bank");
    setSearchParams({ courseId });
  };

  const handleExamSelect = (examId: string) => {
    setSelectedExamId(examId);
    if (examId) {
      setActiveTab("exam");
      setSearchParams({ courseId: selectedCourseId, examId });
    } else {
      setActiveTab("bank");
      setSearchParams({ courseId: selectedCourseId });
    }
  };

  const openCreateQuestionModal = (target: "exam" | "bank") => {
    setQuestionModalTarget(target);
    setEditingQuestion(null);
    resetQuestionForm({
      title: "",
      content: "",
      type: "MULTIPLE_CHOICE",
      defaultScore: 1,
      sampleAnswer: "",
    });
    setQOptions([
      { text: "", isCorrect: true, optionOrder: 0 },
      { text: "", isCorrect: false, optionOrder: 1 },
    ]);
    setModalError(null);
    setIsQuestionModalOpen(true);
  };

  const openEditQuestionModal = (q: Question) => {
    setEditingQuestion(q);
    resetQuestionForm({
      title: q.title,
      content: q.content,
      type: q.type,
      defaultScore: 1,
      sampleAnswer: q.sampleAnswer || "",
    });
    if (q.type === "MULTIPLE_CHOICE" && q.options && q.options.length > 0) {
      setQOptions(
        q.options.map((o, idx) => ({
          id: o.id,
          text: o.text,
          isCorrect: o.isCorrect,
          optionOrder: o.optionOrder ?? idx,
        }))
      );
    } else {
      setQOptions([
        { text: "", isCorrect: true, optionOrder: 0 },
        { text: "", isCorrect: false, optionOrder: 1 },
      ]);
    }
    setModalError(null);
    setIsQuestionModalOpen(true);
  };

  const handleAddOption = () => {
    setQOptions((prev) => [
      ...prev,
      { text: "", isCorrect: false, optionOrder: prev.length },
    ]);
  };

  const handleRemoveOption = (index: number) => {
    if (qOptions.length <= 2) {
      setModalError("سوال چند گزینه‌ای باید حداقل ۲ گزینه داشته باشد.");
      return;
    }
    setQOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleOptionTextChange = (index: number, text: string) => {
    setQOptions((prev) =>
      prev.map((opt, i) => (i === index ? { ...opt, text } : opt))
    );
  };

  const handleCorrectOptionSelect = (index: number) => {
    setQOptions((prev) =>
      prev.map((opt, i) => ({ ...opt, isCorrect: i === index }))
    );
  };

  const handleSaveQuestion = async (data: QuestionFormValues) => {
    setModalError(null);

    if (data.type === "MULTIPLE_CHOICE") {
      if (qOptions.some((o) => !o.text.trim())) {
        setModalError("متن تمام گزینه‌ها را وارد کنید یا گزینه‌های خالی را حذف نمایید.");
        return;
      }
      if (!qOptions.some((o) => o.isCorrect)) {
        setModalError("لطفاً یک گزینه را به عنوان پاسخ صحیح انتخاب کنید.");
        return;
      }
    }

    const payload: QuestionPayload = {
      title: data.title,
      content: data.content,
      type: data.type as QuestionType,
      options:
        data.type === "MULTIPLE_CHOICE"
          ? qOptions.map((o, idx) => ({
              text: o.text.trim(),
              isCorrect: o.isCorrect,
              optionOrder: idx,
            }))
          : undefined,
      sampleAnswer: data.type === "DESCRIPTIVE" ? data.sampleAnswer?.trim() || undefined : undefined,
      defaultScore:
        !editingQuestion && questionModalTarget === "exam"
          ? Number(data.defaultScore) || 1
          : undefined,
    };

    try {
      if (editingQuestion) {
        await teacherService.updateQuestion(editingQuestion.id, payload);
      } else if (questionModalTarget === "exam" && selectedExamId) {
        await teacherService.createAndAddQuestionToExam(selectedExamId, payload);
      } else if (selectedCourseId) {
        await teacherService.createQuestionInBank(selectedCourseId, payload);
      }

      setIsQuestionModalOpen(false);
      if (selectedExamId) fetchExamQuestions(selectedExamId);
      if (selectedCourseId) fetchBankQuestions(selectedCourseId);
    } catch (err: any) {
      setModalError(err?.response?.data?.message || err?.message || "خطا در ذخیره سوال");
    }
  };

  const [confirmState, setConfirmState] = useState<{
    type: "removeFromExam" | "deleteFromBank";
    item: any;
    title: string;
    message: string;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const handleUpdateScore = async (eq: ExamQuestionItem) => {
    const val = Number(scoreEdits[eq.examQuestionId]);
    if (!val || val <= 0) {
      toast.error("نمره پیش‌فرض باید عددی مثبت باشد.");
      return;
    }
    setSavingScoreId(eq.examQuestionId);
    try {
      await teacherService.updateExamQuestionScore(selectedExamId, eq.examQuestionId, val);
      toast.success("نمره سوال بروزرسانی شد");
      await fetchExamQuestions(selectedExamId);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "خطا در بروزرسانی نمره سوال");
    } finally {
      setSavingScoreId(null);
    }
  };

  const handleRemoveFromExam = (eq: ExamQuestionItem) => {
    setConfirmState({
      type: "removeFromExam",
      item: eq,
      title: "حذف سوال از آزمون",
      message: `آیا سوال «${eq.question.title}» از این آزمون حذف شود؟ (در بانک سوالات باقی می‌ماند)`,
    });
  };

  const handleAddFromBank = async (questionId: number) => {
    const score = Number(pickerScores[questionId] || "1");
    if (!score || score <= 0) {
      toast.error("نمره پیش‌فرض باید عددی مثبت باشد.");
      return;
    }
    setAddingBankQId(questionId);
    try {
      await teacherService.addQuestionFromBankToExam(selectedExamId, questionId, score);
      toast.success("سوال به آزمون اضافه شد");
      setPickerScores((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
      await fetchExamQuestions(selectedExamId);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "خطا در افزودن سوال از بانک به آزمون");
    } finally {
      setAddingBankQId(null);
    }
  };

  const handleDeleteFromBank = (q: Question) => {
    setConfirmState({
      type: "deleteFromBank",
      item: q,
      title: "حذف سوال از بانک سوالات",
      message: `آیا سوال «${q.title}» به طور کامل از بانک سوالات حذف شود؟`,
    });
  };

  const executeConfirm = async () => {
    if (!confirmState) return;
    setConfirmLoading(true);
    try {
      if (confirmState.type === "removeFromExam") {
        await teacherService.removeQuestionFromExam(selectedExamId, confirmState.item.examQuestionId);
        toast.success("سوال از آزمون حذف شد");
        fetchExamQuestions(selectedExamId);
      } else {
        await teacherService.deleteQuestionFromBank(confirmState.item.id);
        toast.success("سوال از بانک سوالات حذف شد");
        fetchBankQuestions(selectedCourseId);
      }
      setConfirmState(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "خطا در انجام عملیات");
    } finally {
      setConfirmLoading(false);
    }
  };

  const attachedQuestionIds = new Set(
    examSummary?.questions.map((eq) => eq.question.id) || []
  );

  return (
    <Page title={t("teacher.questionBank.title")}>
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
                  <Link
                    to={`/teacher/exams?courseId=${selectedCourseId}`}
                    className="hover:text-primary-600"
                  >
                    آزمون‌های دوره
                  </Link>
                  <span>/</span>
                </>
              )}
              <span className="font-medium text-gray-800 dark:text-gray-200">
                سوالات و بانک سوالات
              </span>
            </div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <ArchiveBoxIcon className="size-6 text-primary-600 dark:text-primary-400" />
              مدیریت سوالات آزمون و بانک سوالات دوره
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              طراحی سوالات چند گزینه‌ای و تشریحی، تعیین نمره پیش‌فرض هر سوال و استفاده مجدد از بانک سوالات
            </p>
          </div>
        </div>

        <Card className="mt-5 p-4 rounded-xl border border-gray-200 dark:border-dark-600 dark:bg-dark-700">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                انتخاب دوره
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => handleCourseSelect(e.target.value)}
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
                انتخاب آزمون (اختیاری برای مدیریت سوالات آزمون)
              </label>
              <select
                value={selectedExamId}
                onChange={(e) => handleExamSelect(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-200"
              >
                <option value="">-- فقط مشاهده بانک سوالات دوره --</option>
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

        <div className="mt-6 flex border-b border-gray-200 dark:border-dark-600 gap-4">
          {selectedExamId && (
            <button
              onClick={() => setActiveTab("exam")}
              className={`pb-3 px-2 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "exam"
                  ? "border-primary-600 text-primary-600 dark:text-primary-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"
              }`}
            >
              <ClipboardDocumentListIcon className="size-4" />
              سوالات این آزمون
              {examSummary && (
                <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                  {examSummary.questionCount}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setActiveTab("bank")}
            className={`pb-3 px-2 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "bank"
                ? "border-primary-600 text-primary-600 dark:text-primary-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            <ArchiveBoxIcon className="size-4" />
            بانک سوالات دوره
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700 dark:bg-dark-600 dark:text-gray-300">
              {bankQuestions.length}
            </span>
          </button>
        </div>

        {activeTab === "exam" && selectedExamId && (
          <div className="mt-6">

            <div className="flex flex-col gap-4 rounded-xl bg-primary-50/70 p-4 border border-primary-100 sm:flex-row sm:items-center sm:justify-between dark:bg-primary-950/20 dark:border-primary-900/40">
              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">آزمون انتخاب‌شده:</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    {examSummary?.examTitle || "..."}
                  </p>
                </div>
                <div className="h-8 w-px bg-primary-200 dark:bg-primary-800 hidden sm:block" />
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">تعداد سوالات:</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    {examSummary?.questionCount ?? 0} سوال
                  </p>
                </div>
                <div className="h-8 w-px bg-primary-200 dark:bg-primary-800 hidden sm:block" />
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">سقف نمره کل آزمون:</span>
                  <p className="text-base font-extrabold text-primary-700 dark:text-primary-400">
                    {examSummary?.totalScore ?? 0} نمره
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outlined"
                  onClick={openBankPicker}
                  className="flex items-center gap-1.5 bg-white dark:bg-dark-700"
                >
                  <ArchiveBoxIcon className="size-4" />
                  انتخاب از بانک سوالات
                </Button>
                <Button
                  color="primary"
                  onClick={() => openCreateQuestionModal("exam")}
                  className="flex items-center gap-1.5"
                >
                  <PlusIcon className="size-4" />
                  افزودن سوال جدید
                </Button>
              </div>
            </div>

            {loadingExamQuestions ? (
              <div className="mt-12 flex justify-center">
                <Spinner className="size-8 text-primary-600" />
              </div>
            ) : !examSummary || examSummary.questions.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-dark-600">
                <ClipboardDocumentListIcon className="mx-auto size-12 text-gray-400" />
                <h3 className="mt-3 text-base font-medium text-gray-800 dark:text-gray-200">
                  هنوز سوالی به این آزمون اضافه نشده است
                </h3>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  می‌توانید سوال جدید بسازید (که خودکار در بانک سوالات هم ذخیره می‌شود) یا از بانک سوالات دوره انتخاب کنید.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {examSummary.questions.map((eq, index) => (
                  <Card
                    key={eq.examQuestionId}
                    className="rounded-xl border border-gray-200 p-5 shadow-xs dark:border-dark-600 dark:bg-dark-700"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex size-6 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-700 dark:bg-dark-600 dark:text-gray-200">
                            {index + 1}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                              eq.question.type === "MULTIPLE_CHOICE"
                                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                            }`}
                          >
                            {eq.question.type === "MULTIPLE_CHOICE" ? "چند گزینه‌ای" : "تشریحی"}
                          </span>
                          <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            {eq.question.title}
                          </h4>
                        </div>

                        <div
                          className="mt-2.5 text-sm text-gray-700 dark:text-gray-300 [&_p]:mb-1 [&_ul]:list-disc [&_ul]:pr-5 [&_ol]:list-decimal [&_ol]:pr-5"
                          dangerouslySetInnerHTML={{ __html: eq.question.content }}
                        />

                        {eq.question.type === "MULTIPLE_CHOICE" && eq.question.options && (
                          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {eq.question.options.map((opt, oIdx) => (
                              <div
                                key={oIdx}
                                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                                  opt.isCorrect
                                    ? "border-emerald-300 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
                                    : "border-gray-100 bg-gray-50/60 text-gray-600 dark:border-dark-600 dark:bg-dark-700/40 dark:text-gray-300"
                                }`}
                              >
                                {opt.isCorrect && (
                                  <CheckCircleIcon className="size-4 shrink-0 text-emerald-600" />
                                )}
                                <span>{opt.text}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {eq.question.type === "DESCRIPTIVE" && eq.question.sampleAnswer && (
                          <div className="mt-3 rounded-lg bg-gray-50 p-3 text-xs text-gray-600 dark:bg-dark-700/40 dark:text-gray-300">
                            <span className="font-semibold">پاسخ نمونه: </span>
                            <div
                              className="mt-1 [&_p]:mb-1 [&_ul]:list-disc [&_ul]:pr-5 [&_ol]:list-decimal [&_ol]:pr-5"
                              dangerouslySetInnerHTML={{ __html: eq.question.sampleAnswer }}
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-3 border-t border-gray-100 pt-3 md:border-t-0 md:border-r md:pr-4 md:pt-0 dark:border-dark-600 min-w-[210px]">
                        <div className="w-full">
                          <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                            نمره پیش‌فرض در این آزمون
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.25"
                              min="0.25"
                              value={scoreEdits[eq.examQuestionId] ?? eq.defaultScore}
                              onChange={(e) =>
                                setScoreEdits((prev) => ({
                                  ...prev,
                                  [eq.examQuestionId]: e.target.value,
                                }))
                              }
                              className="w-20 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-semibold text-gray-800 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-200"
                            />
                            <Button
                              size="sm"
                              variant="outlined"
                              disabled={savingScoreId === eq.examQuestionId}
                              onClick={() => handleUpdateScore(eq)}
                            >
                              {savingScoreId === eq.examQuestionId ? "..." : "ثبت نمره"}
                            </Button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full justify-end">
                          <Button
                            size="sm"
                            variant="outlined"
                            onClick={() => openEditQuestionModal(eq.question)}
                            className="flex items-center gap-1"
                          >
                            <PencilSquareIcon className="size-4" />
                            ویرایش
                          </Button>
                          <Button
                            size="sm"
                            variant="outlined"
                            onClick={() => handleRemoveFromExam(eq)}
                            className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                            title="حذف از این آزمون"
                          >
                            <TrashIcon className="size-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "bank" && (
          <div className="mt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <MagnifyingGlassIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="جستجو در عنوان یا صورت سوال..."
                    value={bankSearch}
                    onChange={(e) => setBankSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setBankPage(0);
                        fetchBankQuestions(selectedCourseId, bankSearch, bankTypeFilter, 0, bankSize);
                      }
                    }}
                    className="w-full rounded-lg border border-gray-300 bg-white pr-9 pl-8 py-2 text-xs text-gray-800 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-200"
                  />
                  {bankSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setBankSearch("");
                        setBankPage(0);
                        fetchBankQuestions(selectedCourseId, "", bankTypeFilter, 0, bankSize);
                      }}
                      title="پاک کردن متن جستجو"
                      className="absolute left-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-dark-700"
                    >
                      <XMarkIcon className="size-3.5" />
                    </button>
                  )}
                </div>
                <select
                  value={bankTypeFilter}
                  onChange={(e) => {
                    const val = e.target.value as "" | QuestionType;
                    setBankTypeFilter(val);
                    setBankPage(0);
                    fetchBankQuestions(selectedCourseId, bankSearch, val, 0, bankSize);
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-800 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-200"
                >
                  <option value="">همه انواع سوال</option>
                  <option value="MULTIPLE_CHOICE">چند گزینه‌ای</option>
                  <option value="DESCRIPTIVE">تشریحی</option>
                </select>
                <Button
                  variant="outlined"
                  size="sm"
                  onClick={() => {
                    setBankPage(0);
                    fetchBankQuestions(selectedCourseId, bankSearch, bankTypeFilter, 0, bankSize);
                  }}
                >
                  {t("common.search")}
                </Button>
                {(bankSearch || bankTypeFilter) && (
                  <Button
                    variant="outlined"
                    size="sm"
                    onClick={() => {
                      setBankSearch("");
                      setBankTypeFilter("");
                      setBankPage(0);
                      fetchBankQuestions(selectedCourseId, "", "", 0, bankSize);
                    }}
                    className="flex items-center gap-1 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    <XMarkIcon className="size-3.5" />
                    {t("common.clearFilter")}
                  </Button>
                )}
              </div>

              {selectedCourseId && (
                <Button
                  color="primary"
                  onClick={() => openCreateQuestionModal("bank")}
                  className="flex items-center gap-1.5"
                >
                  <PlusIcon className="size-4" />
                  تعریف سوال در بانک دوره
                </Button>
              )}
            </div>

            {loadingBank ? (
              <div className="mt-12 flex justify-center">
                <Spinner className="size-8 text-primary-600" />
              </div>
            ) : bankQuestions.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-dark-600">
                <ArchiveBoxIcon className="mx-auto size-12 text-gray-400" />
                <h3 className="mt-3 text-base font-medium text-gray-800 dark:text-gray-200">
                  سوالی در بانک سوالات این دوره یافت نشد
                </h3>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  تمام سوالاتی که در آزمون‌های این دوره یا مستقیماً اینجا تعریف کنید، در بانک سوالات دوره ذخیره می‌شوند.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4">
                {bankQuestions.map((q) => (
                  <Card
                    key={q.id}
                    className="rounded-xl border border-gray-200 p-5 shadow-xs dark:border-dark-600 dark:bg-dark-700"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                              q.type === "MULTIPLE_CHOICE"
                                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                            }`}
                          >
                            {q.type === "MULTIPLE_CHOICE" ? "چند گزینه‌ای" : "تشریحی"}
                          </span>
                          <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            {q.title}
                          </h4>
                        </div>
                        <div
                          className="mt-2 text-sm text-gray-700 dark:text-gray-300 [&_p]:mb-1 [&_ul]:list-disc [&_ul]:pr-5 [&_ol]:list-decimal [&_ol]:pr-5"
                          dangerouslySetInnerHTML={{ __html: q.content }}
                        />

                        {q.type === "MULTIPLE_CHOICE" && q.options && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {q.options.map((opt, idx) => (
                              <span
                                key={idx}
                                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs ${
                                  opt.isCorrect
                                    ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                                    : "border-gray-200 bg-gray-50 text-gray-600 dark:border-dark-600 dark:bg-dark-700/40 dark:text-gray-300"
                                }`}
                              >
                                {opt.isCorrect && <CheckCircleIcon className="size-3.5" />}
                                {opt.text}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outlined"
                          onClick={() => openEditQuestionModal(q)}
                          className="flex items-center gap-1"
                        >
                          <PencilSquareIcon className="size-4" />
                          ویرایش
                        </Button>
                        <Button
                          size="sm"
                          variant="outlined"
                          onClick={() => handleDeleteFromBank(q)}
                          className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          <TrashIcon className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
            <Pagination
              page={bankPage}
              size={bankSize}
              totalElements={bankTotalElements}
              totalPages={bankTotalPages}
              onPageChange={(p) => {
                setBankPage(p);
                fetchBankQuestions(selectedCourseId, undefined, undefined, p, bankSize);
              }}
              onSizeChange={(s) => {
                setBankSize(s);
                setBankPage(0);
                fetchBankQuestions(selectedCourseId, undefined, undefined, 0, s);
              }}
            />
          </div>
        )}

        {isQuestionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
            <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl dark:bg-dark-700 border dark:border-dark-600 my-8">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  {editingQuestion
                    ? "ویرایش سوال"
                    : questionModalTarget === "exam"
                    ? "افزودن سوال جدید به آزمون"
                    : "تعریف سوال جدید در بانک سوالات"}
                </h2>
                <button
                  onClick={() => setIsQuestionModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="size-5" />
                </button>
              </div>

              {modalError && (
                <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleQuestionSubmit(handleSaveQuestion)} className="mt-4 space-y-4">

                {!editingQuestion && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-200 mb-2">
                      نوع سوال *
                    </label>
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-200 cursor-pointer">
                        <input
                          type="radio"
                          value="MULTIPLE_CHOICE"
                          {...registerQuestion("type")}
                          className="size-4 accent-primary-600 cursor-pointer"
                        />
                        <span>سوال چند گزینه‌ای</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-200 cursor-pointer">
                        <input
                          type="radio"
                          value="DESCRIPTIVE"
                          {...registerQuestion("type")}
                          className="size-4 accent-primary-600 cursor-pointer"
                        />
                        <span>سوال تشریحی</span>
                      </label>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className={!editingQuestion && questionModalTarget === "exam" ? "sm:col-span-2" : "sm:col-span-3"}>
                    <Input
                      label="عنوان کوتاه سوال (الزامی برای بانک سوالات) *"
                      placeholder="مثال: تعریف وراثت در جاوا"
                      {...registerQuestion("title")}
                      error={questionErrors.title?.message}
                    />
                  </div>
                  {!editingQuestion && questionModalTarget === "exam" && (
                    <div>
                      <Input
                        label="نمره پیش‌فرض در آزمون *"
                        type="number"
                        step="0.25"
                        min="0.25"
                        {...registerQuestion("defaultScore")}
                        error={questionErrors.defaultScore?.message}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <Controller
                    name="content"
                    control={controlQuestion}
                    render={({ field }) => (
                      <RichTextEditor
                        label="صورت سوال *"
                        placeholder="متن کامل سوال را اینجا بنویسید..."
                        value={field.value || ""}
                        onChange={field.onChange}
                        error={questionErrors.content?.message}
                        minHeight={110}
                      />
                    )}
                  />
                </div>

                {qType === "MULTIPLE_CHOICE" ? (
                  <div className="space-y-2.5 rounded-xl border border-gray-200 p-4 dark:border-dark-600">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                        گزینه‌های سوال (پاسخ صحیح را علامت بزنید)
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outlined"
                        onClick={handleAddOption}
                        className="flex items-center gap-1"
                      >
                        <PlusIcon className="size-3.5" />
                        افزودن گزینه جدید
                      </Button>
                    </div>

                    <div className="space-y-2 mt-2">
                      {qOptions.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="correctOption"
                            checked={opt.isCorrect}
                            onChange={() => handleCorrectOptionSelect(idx)}
                            title="انتخاب به عنوان پاسخ صحیح"
                            className="size-4 accent-emerald-600 cursor-pointer"
                          />
                          <input
                            type="text"
                            placeholder={`گزینه ${idx + 1}`}
                            value={opt.text}
                            onChange={(e) => handleOptionTextChange(idx, e.target.value)}
                            className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-800 dark:border-dark-600 dark:bg-dark-700 dark:text-gray-200"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(idx)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                            title="حذف گزینه"
                          >
                            <TrashIcon className="size-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <Controller
                      name="sampleAnswer"
                      control={controlQuestion}
                      render={({ field }) => (
                        <RichTextEditor
                          label="پاسخ نمونه / کلید تصحیح (اختیاری)"
                          placeholder="پاسخ نمونه جهت راهنمایی هنگام تصحیح..."
                          value={field.value || ""}
                          onChange={field.onChange}
                          error={questionErrors.sampleAnswer?.message}
                          minHeight={90}
                        />
                      )}
                    />
                  </div>
                )}

                {!editingQuestion && questionModalTarget === "exam" && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                    * این سوال پس از ثبت، به صورت خودکار به بانک سوالات این دوره نیز اضافه خواهد شد.
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() => setIsQuestionModalOpen(false)}
                    disabled={savingQuestion}
                  >
                    انصراف
                  </Button>
                  <Button type="submit" color="primary" disabled={savingQuestion}>
                    {savingQuestion ? "در حال ذخیره..." : editingQuestion ? "بروزرسانی سوال" : "ثبت سوال"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isBankPickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
            <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl dark:bg-dark-700 border dark:border-dark-600 my-8">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-dark-600">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    انتخاب سوال از بانک سوالات دوره
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    سوال مورد نظر را انتخاب و نمره پیش‌فرض آن را برای این آزمون مشخص کنید.
                  </p>
                </div>
                <button
                  onClick={() => setIsBankPickerOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="size-5" />
                </button>
              </div>

              <div className="mt-4 max-h-[60vh] overflow-y-auto space-y-3">
                {loadingPicker ? (
                  <div className="flex justify-center py-8">
                    <Spinner className="size-6 text-primary-600" />
                  </div>
                ) : pickerQuestions.length === 0 ? (
                  <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    هنوز سوالی در بانک سوالات این دوره تعریف نشده است.
                  </p>
                ) : (
                  pickerQuestions.map((q) => {
                    const isAlreadyAdded = attachedQuestionIds.has(q.id);
                    return (
                      <div
                        key={q.id}
                        className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-dark-600"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700 dark:bg-dark-600 dark:text-gray-300">
                              {q.type === "MULTIPLE_CHOICE" ? "تستی" : "تشریحی"}
                            </span>
                            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                              {q.title}
                            </span>
                          </div>
                          <div
                            className="mt-1 text-xs text-gray-600 dark:text-gray-400 line-clamp-2 [&_p]:mb-0.5"
                            dangerouslySetInnerHTML={{ __html: q.content }}
                          />
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isAlreadyAdded ? (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                              <CheckCircleIcon className="size-4" />
                              قبلاً به آزمون اضافه شده
                            </span>
                          ) : (
                            <>
                              <input
                                type="number"
                                step="0.25"
                                min="0.25"
                                placeholder="نمره"
                                value={pickerScores[q.id] ?? "1"}
                                onChange={(e) =>
                                  setPickerScores((prev) => ({ ...prev, [q.id]: e.target.value }))
                                }
                                className="w-16 rounded-lg border border-gray-300 px-2 py-1.5 text-xs text-center dark:border-dark-600 dark:bg-dark-800 dark:text-gray-200"
                              />
                              <Button
                                size="sm"
                                color="primary"
                                disabled={addingBankQId === q.id}
                                onClick={() => handleAddFromBank(q.id)}
                              >
                                {addingBankQId === q.id ? "..." : "+ افزودن"}
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-5 flex justify-end border-t border-gray-100 pt-3 dark:border-dark-600">
                <Button variant="outlined" onClick={() => setIsBankPickerOpen(false)}>
                  بستن
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(confirmState)}
        title={confirmState?.title || ""}
        message={confirmState?.message || ""}
        confirmLabel="بله، حذف شود"
        loading={confirmLoading}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </Page>
  );
}
