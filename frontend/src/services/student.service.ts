import { apiClient } from "@/utils/axios";
import { REST_ENDPOINTS } from "@/constants/rest.const";
import { Course } from "@/types/course.types";
import {
  ExamSession,
  SaveAnswerPayload,
  StudentExamSummary,
} from "@/types/student-exam.types";

export const studentService = {
  // لیست دوره‌های ثبت‌نام شده دانشجو
  getMyCourses: async (): Promise<Course[]> => {
    const res = await apiClient.get<Course[]>(REST_ENDPOINTS.STUDENT.COURSES);
    return res.data;
  },

  // لیست آزمون‌های یک دوره برای دانشجو
  getCourseExams: async (courseId: number | string): Promise<StudentExamSummary[]> => {
    const res = await apiClient.get<StudentExamSummary[]>(
      REST_ENDPOINTS.STUDENT.COURSE_EXAMS(courseId)
    );
    return res.data;
  },

  // شروع یا ادامه آزمون
  startOrResumeExam: async (examId: number | string): Promise<ExamSession> => {
    const res = await apiClient.post<ExamSession>(
      REST_ENDPOINTS.STUDENT.START_EXAM(examId)
    );
    return res.data;
  },

  // ذخیره موقت پاسخ یک سوال در حین آزمون
  saveAnswer: async (
    examId: number | string,
    payload: SaveAnswerPayload
  ): Promise<void> => {
    await apiClient.post(REST_ENDPOINTS.STUDENT.SAVE_ANSWER(examId), payload);
  },

  // ثبت نهایی و پایان آزمون
  submitExam: async (examId: number | string): Promise<StudentExamSummary> => {
    const res = await apiClient.post<StudentExamSummary>(
      REST_ENDPOINTS.STUDENT.SUBMIT_EXAM(examId)
    );
    return res.data;
  },
};
