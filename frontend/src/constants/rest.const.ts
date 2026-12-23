const API_PREFIX = "/api/v1";

export const REST_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_PREFIX}/auth/login`,
    REGISTER: `${API_PREFIX}/auth/register`,
    LOGOUT: `${API_PREFIX}/auth/logout`,
    ME: `${API_PREFIX}/auth/me`,
    AVATAR: `${API_PREFIX}/auth/me/avatar`,
    CHANGE_PASSWORD: `${API_PREFIX}/auth/change-password`,
  },
  DASHBOARD: {
    OVERVIEW: `${API_PREFIX}/dashboard/overview`,
  },
  ADMIN: {
    USERS: `${API_PREFIX}/admin/users`,
    APPROVE_USER: (id: number | string) => `${API_PREFIX}/admin/users/${id}/approve`,
    REJECT_USER: (id: number | string) => `${API_PREFIX}/admin/users/${id}/reject`,
    RESET_PASSWORD: (id: number | string) => `${API_PREFIX}/admin/users/${id}/reset-password`,
    UPDATE_USER_ROLE: (id: number | string) => `${API_PREFIX}/admin/users/${id}/role`,
    COURSES: `${API_PREFIX}/admin/courses`,
    COURSE_EXAMS: (courseId: number | string) => `${API_PREFIX}/admin/courses/${courseId}/exams`,
    COURSE_MEMBERS: (courseId: number | string) => `${API_PREFIX}/admin/courses/${courseId}/members`,
  },
  TEACHER: {
    COURSES: `${API_PREFIX}/teacher/courses`,
    EXAMS: `${API_PREFIX}/teacher/exams`,
    COURSE_EXAMS: (courseId: number | string) => `${API_PREFIX}/teacher/courses/${courseId}/exams`,
    QUESTIONS: `${API_PREFIX}/teacher/questions`,
    EXAM_QUESTIONS: (examId: number | string) => `${API_PREFIX}/teacher/exams/${examId}/questions`,
    QUESTION_BANK: (courseId: number | string) => `${API_PREFIX}/teacher/courses/${courseId}/question-bank`,
    GRADING: (examId: number | string) => `${API_PREFIX}/teacher/exams/${examId}/submissions`,
    GRADE_SUBMISSION: (submissionId: number | string) => `${API_PREFIX}/teacher/submissions/${submissionId}/grade`,
  },
  STUDENT: {
    COURSES: `${API_PREFIX}/student/courses`,
    COURSE_EXAMS: (courseId: number | string) => `${API_PREFIX}/student/courses/${courseId}/exams`,
    START_EXAM: (examId: number | string) => `${API_PREFIX}/student/exams/${examId}/start`,
    SAVE_ANSWER: (examId: number | string) => `${API_PREFIX}/student/exams/${examId}/answers`,
    SUBMIT_EXAM: (examId: number | string) => `${API_PREFIX}/student/exams/${examId}/submit`,
  },
} as const;

export const NOTIFICATIONS = {
  LIST: `${API_PREFIX}/notifications`,
  DELETE: (id: string) => `${API_PREFIX}/notifications/${id}`,
  CLEAR: `${API_PREFIX}/notifications`,
  VAPID_PUBLIC_KEY: `${API_PREFIX}/notifications/vapid-public-key`,
  PUSH_SUBSCRIPTION: `${API_PREFIX}/notifications/push-subscription`,
};

export const USERS = {
  LOGIN: REST_ENDPOINTS.AUTH.LOGIN,
  REGISTER: REST_ENDPOINTS.AUTH.REGISTER,
  LOGOUT: REST_ENDPOINTS.AUTH.LOGOUT,
  ME: REST_ENDPOINTS.AUTH.ME,
};
