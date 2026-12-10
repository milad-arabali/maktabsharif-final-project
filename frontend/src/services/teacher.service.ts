import { apiClient } from "@/utils/axios";
import { REST_ENDPOINTS } from "@/constants/rest.const";
import { Course } from "@/types/course.types";
import { Exam, ExamPayload } from "@/types/exam.types";
import {
  ExamQuestionItem,
  ExamQuestionsSummary,
  Question,
  QuestionPayload,
  QuestionType,
} from "@/types/question.types";
import {
  ExamSubmissionSummary,
  GradeScoreItem,
  SubmissionDetail,
} from "@/types/grading.types";

export const teacherService = {
  // دوره‌های استاد
  getMyCourses: async (): Promise<Course[]> => {
    const res = await apiClient.get<Course[]>(REST_ENDPOINTS.TEACHER.COURSES);
    return res.data;
  },

  getCourseDetail: async (courseId: number | string): Promise<Course> => {
    const res = await apiClient.get<Course>(`${REST_ENDPOINTS.TEACHER.COURSES}/${courseId}`);
    return res.data;
  },

  // آزمون‌های یک دوره
  getCourseExams: async (courseId: number | string): Promise<Exam[]> => {
    const res = await apiClient.get<Exam[]>(REST_ENDPOINTS.TEACHER.COURSE_EXAMS(courseId));
    return res.data;
  },

  // مشاهده جزئیات یک آزمون
  getExamDetail: async (examId: number | string): Promise<Exam> => {
    const res = await apiClient.get<Exam>(`${REST_ENDPOINTS.TEACHER.EXAMS}/${examId}`);
    return res.data;
  },

  // تعریف آزمون جدید برای یک دوره
  createExam: async (courseId: number | string, payload: ExamPayload): Promise<Exam> => {
    const res = await apiClient.post<Exam>(REST_ENDPOINTS.TEACHER.COURSE_EXAMS(courseId), payload);
    return res.data;
  },

  // ویرایش آزمون
  updateExam: async (examId: number | string, payload: ExamPayload): Promise<Exam> => {
    const res = await apiClient.put<Exam>(`${REST_ENDPOINTS.TEACHER.EXAMS}/${examId}`, payload);
    return res.data;
  },

  // حذف آزمون
  deleteExam: async (examId: number | string): Promise<void> => {
    await apiClient.delete(`${REST_ENDPOINTS.TEACHER.EXAMS}/${examId}`);
  },

  // --- فاز C: بانک سوالات و سوالات آزمون ---

  // مشاهده بانک سوالات یک دوره
  getCourseQuestionBank: async (
    courseId: number | string,
    params?: { type?: QuestionType; search?: string }
  ): Promise<Question[]> => {
    const res = await apiClient.get<Question[]>(
      REST_ENDPOINTS.TEACHER.QUESTION_BANK(courseId),
      { params }
    );
    return res.data;
  },

  // ایجاد سوال جدید مستقیماً در بانک سوالات دوره
  createQuestionInBank: async (
    courseId: number | string,
    payload: QuestionPayload
  ): Promise<Question> => {
    const res = await apiClient.post<Question>(
      REST_ENDPOINTS.TEACHER.QUESTION_BANK(courseId),
      payload
    );
    return res.data;
  },

  // ویرایش سوال
  updateQuestion: async (
    questionId: number | string,
    payload: QuestionPayload
  ): Promise<Question> => {
    const res = await apiClient.put<Question>(
      `${REST_ENDPOINTS.TEACHER.QUESTIONS}/${questionId}`,
      payload
    );
    return res.data;
  },

  // حذف سوال از بانک سوالات
  deleteQuestionFromBank: async (questionId: number | string): Promise<void> => {
    await apiClient.delete(`${REST_ENDPOINTS.TEACHER.QUESTIONS}/${questionId}`);
  },

  // مشاهده سوالات یک آزمون و مجموع نمرات
  getExamQuestions: async (examId: number | string): Promise<ExamQuestionsSummary> => {
    const res = await apiClient.get<ExamQuestionsSummary>(
      REST_ENDPOINTS.TEACHER.EXAM_QUESTIONS(examId)
    );
    return res.data;
  },

  // ایجاد سوال جدید در آزمون (به صورت خودکار به بانک سوالات دوره هم اضافه می‌شود)
  createAndAddQuestionToExam: async (
    examId: number | string,
    payload: QuestionPayload
  ): Promise<ExamQuestionItem> => {
    const res = await apiClient.post<ExamQuestionItem>(
      `${REST_ENDPOINTS.TEACHER.EXAM_QUESTIONS(examId)}/new`,
      payload
    );
    return res.data;
  },

  // افزودن سوال از بانک سوالات به آزمون
  addQuestionFromBankToExam: async (
    examId: number | string,
    questionId: number,
    defaultScore: number
  ): Promise<ExamQuestionItem> => {
    const res = await apiClient.post<ExamQuestionItem>(
      `${REST_ENDPOINTS.TEACHER.EXAM_QUESTIONS(examId)}/from-bank`,
      { questionId, defaultScore }
    );
    return res.data;
  },

  // ویرایش نمره پیش‌فرض یک سوال در آزمون
  updateExamQuestionScore: async (
    examId: number | string,
    examQuestionId: number | string,
    defaultScore: number
  ): Promise<ExamQuestionItem> => {
    const res = await apiClient.patch<ExamQuestionItem>(
      `${REST_ENDPOINTS.TEACHER.EXAM_QUESTIONS(examId)}/${examQuestionId}/score`,
      { defaultScore }
    );
    return res.data;
  },

  // حذف سوال از آزمون (در بانک باقی می‌ماند)
  removeQuestionFromExam: async (
    examId: number | string,
    examQuestionId: number | string
  ): Promise<void> => {
    await apiClient.delete(
      `${REST_ENDPOINTS.TEACHER.EXAM_QUESTIONS(examId)}/${examQuestionId}`
    );
  },

  // --- فاز E: نمره‌دهی و مشاهده نتایج ---

  // لیست شرکت‌کنندگان و وضعیت آزمون هر دانشجو
  getExamSubmissions: async (examId: number | string): Promise<ExamSubmissionSummary[]> => {
    const res = await apiClient.get<ExamSubmissionSummary[]>(
      REST_ENDPOINTS.TEACHER.GRADING(examId)
    );
    return res.data;
  },

  // جزئیات پاسخ‌های یک دانشجو
  getSubmissionDetail: async (submissionId: number | string): Promise<SubmissionDetail> => {
    const res = await apiClient.get<SubmissionDetail>(
      `/api/v1/teacher/submissions/${submissionId}`
    );
    return res.data;
  },

  // ثبت نمرات تشریحی (یا اصلاح نمره)
  gradeSubmission: async (
    submissionId: number | string,
    scores: GradeScoreItem[]
  ): Promise<SubmissionDetail> => {
    const res = await apiClient.post<SubmissionDetail>(
      REST_ENDPOINTS.TEACHER.GRADE_SUBMISSION(submissionId),
      { scores }
    );
    return res.data;
  },
};
