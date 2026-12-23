import { apiClient } from "@/utils/axios";
import { REST_ENDPOINTS } from "@/constants/rest.const";
import { User } from "@/types/user.types";
import { Course, CoursePayload, UpdateUserPayload } from "@/types/course.types";
import { Exam } from "@/types/exam.types";
import { PageResponse } from "@/types/pagination.types";

export interface UserFilterParams {
  role?: string;
  status?: string;
  search?: string;
  page?: number;
  size?: number;
}

export const getAdminUsers = async (params?: UserFilterParams): Promise<PageResponse<User>> => {
  const response = await apiClient.get<PageResponse<User>>(REST_ENDPOINTS.ADMIN.USERS, { params });
  return response.data;
};

export const approveUser = async (id: number | string): Promise<User> => {
  const response = await apiClient.patch<User>(REST_ENDPOINTS.ADMIN.APPROVE_USER(id));
  return response.data;
};

export const rejectUser = async (id: number | string): Promise<User> => {
  const response = await apiClient.patch<User>(REST_ENDPOINTS.ADMIN.REJECT_USER(id));
  return response.data;
};

export const updateUser = async (id: number | string, payload: UpdateUserPayload): Promise<User> => {
  const response = await apiClient.put<User>(`${REST_ENDPOINTS.ADMIN.USERS}/${id}`, payload);
  return response.data;
};

export const deleteUser = async (id: number | string): Promise<void> => {
  await apiClient.delete(`${REST_ENDPOINTS.ADMIN.USERS}/${id}`);
};

export const resetUserPassword = async (id: number | string): Promise<string> => {
  const response = await apiClient.patch<{ message: string }>(REST_ENDPOINTS.ADMIN.RESET_PASSWORD(id));
  return response.data?.message || "رمز عبور کاربر به کد ملی پیش‌فرض بازنشانی شد";
};

export const getAdminCourses = async (params?: { page?: number; size?: number }): Promise<PageResponse<Course>> => {
  const response = await apiClient.get<PageResponse<Course>>(REST_ENDPOINTS.ADMIN.COURSES, { params });
  return response.data;
};

export const getAdminCourseById = async (id: number | string): Promise<Course> => {
  const response = await apiClient.get<Course>(`${REST_ENDPOINTS.ADMIN.COURSES}/${id}`);
  return response.data;
};

export const createCourse = async (payload: CoursePayload): Promise<Course> => {
  const response = await apiClient.post<Course>(REST_ENDPOINTS.ADMIN.COURSES, payload);
  return response.data;
};

export const updateCourse = async (id: number | string, payload: CoursePayload): Promise<Course> => {
  const response = await apiClient.put<Course>(`${REST_ENDPOINTS.ADMIN.COURSES}/${id}`, payload);
  return response.data;
};

export const deleteCourse = async (id: number | string): Promise<void> => {
  await apiClient.delete(`${REST_ENDPOINTS.ADMIN.COURSES}/${id}`);
};

export const assignTeacherToCourse = async (courseId: number | string, teacherId: number | string): Promise<Course> => {
  const response = await apiClient.post<Course>(`${REST_ENDPOINTS.ADMIN.COURSES}/${courseId}/teacher/${teacherId}`);
  return response.data;
};

export const addStudentToCourse = async (courseId: number | string, studentId: number | string): Promise<Course> => {
  const response = await apiClient.post<Course>(`${REST_ENDPOINTS.ADMIN.COURSES}/${courseId}/students/${studentId}`);
  return response.data;
};

export const removeStudentFromCourse = async (courseId: number | string, studentId: number | string): Promise<Course> => {
  const response = await apiClient.delete<Course>(`${REST_ENDPOINTS.ADMIN.COURSES}/${courseId}/students/${studentId}`);
  return response.data;
};

export const getAdminCourseExams = async (courseId: number | string): Promise<Exam[]> => {
  const response = await apiClient.get<Exam[]>(REST_ENDPOINTS.ADMIN.COURSE_EXAMS(courseId));
  return response.data;
};
