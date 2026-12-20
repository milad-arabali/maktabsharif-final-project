import { apiClient } from "@/utils/axios";
import { REST_ENDPOINTS } from "@/constants/rest.const";
import { Course } from "@/types/course.types";
import { Exam, ExamPayload } from "@/types/exam.types";
import { PageResponse } from "@/types/pagination.types";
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

  getMyCourses: async (params?: { page?: number; size?: number }): Promise<PageResponse<Course>> => {
    const res = await apiClient.get<PageResponse<Course>>(REST_ENDPOINTS.TEACHER.COURSES, { params });
    return res.data;
  },

  getCourseDetail: async (courseId: number | string): Promise<Course> => {
    const res = await apiClient.get<Course>(`${REST_ENDPOINTS.TEACHER.COURSES}/${courseId}`);
    return res.data;
  },

  getCourseExams: async (
    courseId: number | string,
    params?: { page?: number; size?: number }
  ): Promise<PageResponse<Exam>> => {
    const res = await apiClient.get<PageResponse<Exam>>(
      REST_ENDPOINTS.TEACHER.COURSE_EXAMS(courseId),
      { params }
    );
    return res.data;
  },

  getExamDetail: async (examId: number | string): Promise<Exam> => {
    const res = await apiClient.get<Exam>(`${REST_ENDPOINTS.TEACHER.EXAMS}/${examId}`);
    return res.data;
  },

  createExam: async (courseId: number | string, payload: ExamPayload): Promise<Exam> => {
    const res = await apiClient.post<Exam>(REST_ENDPOINTS.TEACHER.COURSE_EXAMS(courseId), payload);
    return res.data;
  },

  updateExam: async (examId: number | string, payload: ExamPayload): Promise<Exam> => {
    const res = await apiClient.put<Exam>(`${REST_ENDPOINTS.TEACHER.EXAMS}/${examId}`, payload);
    return res.data;
  },

  deleteExam: async (examId: number | string): Promise<void> => {
    await apiClient.delete(`${REST_ENDPOINTS.TEACHER.EXAMS}/${examId}`);
  },

  getCourseQuestionBank: async (
    courseId: number | string,
    params?: { type?: QuestionType; search?: string; page?: number; size?: number }
  ): Promise<PageResponse<Question>> => {
    const res = await apiClient.get<PageResponse<Question>>(
      REST_ENDPOINTS.TEACHER.QUESTION_BANK(courseId),
      { params }
    );
    return res.data;
  },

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

  deleteQuestionFromBank: async (questionId: number | string): Promise<void> => {
    await apiClient.delete(`${REST_ENDPOINTS.TEACHER.QUESTIONS}/${questionId}`);
  },

  getExamQuestions: async (examId: number | string): Promise<ExamQuestionsSummary> => {
    const res = await apiClient.get<ExamQuestionsSummary>(
      REST_ENDPOINTS.TEACHER.EXAM_QUESTIONS(examId)
    );
    return res.data;
  },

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

  removeQuestionFromExam: async (
    examId: number | string,
    examQuestionId: number | string
  ): Promise<void> => {
    await apiClient.delete(
      `${REST_ENDPOINTS.TEACHER.EXAM_QUESTIONS(examId)}/${examQuestionId}`
    );
  },

  getExamSubmissions: async (
    examId: number | string,
    params?: { page?: number; size?: number }
  ): Promise<PageResponse<ExamSubmissionSummary>> => {
    const res = await apiClient.get<PageResponse<ExamSubmissionSummary>>(
      REST_ENDPOINTS.TEACHER.GRADING(examId),
      { params }
    );
    return res.data;
  },

  getSubmissionDetail: async (submissionId: number | string): Promise<SubmissionDetail> => {
    const res = await apiClient.get<SubmissionDetail>(
      `/api/v1/teacher/submissions/${submissionId}`
    );
    return res.data;
  },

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
