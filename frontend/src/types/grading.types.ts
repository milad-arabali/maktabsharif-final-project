import { QuestionType } from "./question.types";
import { AttemptStatus } from "./student-exam.types";

export interface ExamSubmissionSummary {
  submissionId: number;
  examId: number;
  studentId: number;
  studentName: string;
  studentUsername: string;
  studentNationalCode: string;
  status: AttemptStatus;
  startedAt: string;
  submittedAt?: string | null;
  totalScore?: number | null;
  maxExamScore: number;
  graded: boolean;
}

export interface StudentAnswerGrade {
  answerId?: number | null;
  examQuestionId: number;
  questionTitle: string;
  questionContent: string;
  questionType: QuestionType;
  defaultScore: number;
  selectedOptionId?: number | null;
  selectedOptionText?: string | null;
  correctOptionText?: string | null;
  isCorrectOption?: boolean | null;
  descriptiveAnswer?: string | null;
  sampleAnswer?: string | null;
  earnedScore?: number | null;
}

export interface SubmissionDetail {
  submissionId: number;
  examId: number;
  examTitle: string;
  studentId: number;
  studentName: string;
  studentNationalCode: string;
  status: AttemptStatus;
  submittedAt?: string | null;
  totalScore?: number | null;
  maxExamScore: number;
  graded: boolean;
  answers: StudentAnswerGrade[];
}

export interface GradeScoreItem {
  examQuestionId: number;
  score: number;
}
