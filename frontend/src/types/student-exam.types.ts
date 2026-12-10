import { QuestionType } from "./question.types";

export type AttemptStatus = "NOT_STARTED" | "IN_PROGRESS" | "SUBMITTED" | "TIMED_OUT";

export interface StudentExamSummary {
  id: number;
  title: string;
  description?: string;
  durationMinutes: number;
  courseId: number;
  courseTitle: string;
  questionCount: number;
  totalScore: number;
  attemptStatus: AttemptStatus;
  earnedScore?: number | null;
  graded: boolean;
}

export interface StudentOption {
  id: number;
  text: string;
  optionOrder: number;
}

export interface StudentQuestion {
  examQuestionId: number;
  questionId: number;
  title: string;
  content: string;
  type: QuestionType;
  defaultScore: number;
  questionOrder: number;
  options?: StudentOption[];
  selectedOptionId?: number | null;
  descriptiveAnswer?: string | null;
}

export interface ExamSession {
  submissionId: number;
  examId: number;
  examTitle: string;
  courseTitle: string;
  durationMinutes: number;
  status: AttemptStatus;
  startedAt: string;
  expiresAt: string;
  remainingSeconds: number;
  totalScore: number;
  questions: StudentQuestion[];
}

export interface SaveAnswerPayload {
  examQuestionId: number;
  selectedOptionId?: number | null;
  descriptiveAnswer?: string | null;
}
