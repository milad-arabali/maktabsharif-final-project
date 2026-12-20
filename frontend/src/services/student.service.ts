import { apiClient } from "@/utils/axios";
import { REST_ENDPOINTS } from "@/constants/rest.const";
import { Course } from "@/types/course.types";
import { PageResponse } from "@/types/pagination.types";
import {
  ExamSession,
  SaveAnswerPayload,
  StudentExamSummary,
} from "@/types/student-exam.types";

export const studentService = {

  getMyCourses: async (params?: { page?: number; size?: number }): Promise<PageResponse<Course>> => {
    const res = await apiClient.get<PageResponse<Course>>(REST_ENDPOINTS.STUDENT.COURSES, { params });
    return res.data;
  },

  getCourseExams: async (
    courseId: number | string,
    params?: { page?: number; size?: number }
  ): Promise<PageResponse<StudentExamSummary>> => {
    const res = await apiClient.get<PageResponse<StudentExamSummary>>(
      REST_ENDPOINTS.STUDENT.COURSE_EXAMS(courseId),
      { params }
    );
    return res.data;
  },

  startOrResumeExam: async (examId: number | string): Promise<ExamSession> => {
    const res = await apiClient.post<ExamSession>(
      REST_ENDPOINTS.STUDENT.START_EXAM(examId)
    );
    return res.data;
  },

  saveAnswer: async (
    examId: number | string,
    payload: SaveAnswerPayload
  ): Promise<void> => {
    await apiClient.post(REST_ENDPOINTS.STUDENT.SAVE_ANSWER(examId), payload);
  },

  submitExam: async (examId: number | string): Promise<StudentExamSummary> => {
    const res = await apiClient.post<StudentExamSummary>(
      REST_ENDPOINTS.STUDENT.SUBMIT_EXAM(examId)
    );
    return res.data;
  },
};
