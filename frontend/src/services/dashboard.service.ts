import { apiClient } from "@/utils/axios";
import { REST_ENDPOINTS } from "@/constants/rest.const";

export interface DashboardExamItem {
  id: number;
  title: string;
  courseTitle: string;
  courseId: number;
  durationMinutes: number;
  questionCount: number;
  attemptStatus?: string;
}

export interface DashboardOverview {
  role: string;
  totalCourses: number;
  totalExams: number;
  totalQuestions: number;
  totalUsers: number;
  pendingUsers: number;
  totalSubmissions: number;
  gradedSubmissions: number;
  recentExams: DashboardExamItem[];
  chartCategories: string[];
  chartParticipants: number[];
  chartGraded: number[];
}

export const dashboardService = {
  getOverview: async (): Promise<DashboardOverview> => {
    const res = await apiClient.get<DashboardOverview>(REST_ENDPOINTS.DASHBOARD.OVERVIEW);
    return res.data;
  },
};
