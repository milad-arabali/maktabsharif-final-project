export interface Exam {
  id: number;
  title: string;
  description: string;
  durationMinutes: number;
  courseId: number;
  courseTitle?: string;
  courseCode?: string;
  teacherId?: number;
  teacherName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExamPayload {
  title: string;
  description?: string;
  durationMinutes: number;
}
