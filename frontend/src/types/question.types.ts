export type QuestionType = "MULTIPLE_CHOICE" | "DESCRIPTIVE";

export interface QuestionOption {
  id?: number;
  text: string;
  isCorrect: boolean;
  optionOrder?: number;
}

export interface Question {
  id: number;
  title: string;
  content: string;
  type: QuestionType;
  courseId: number;
  courseTitle?: string;
  teacherId?: number;
  options?: QuestionOption[];
  sampleAnswer?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionPayload {
  title: string;
  content: string;
  type: QuestionType;
  options?: QuestionOption[];
  sampleAnswer?: string;
  defaultScore?: number;
}

export interface ExamQuestionItem {
  examQuestionId: number;
  examId: number;
  defaultScore: number;
  questionOrder: number;
  question: Question;
}

export interface ExamQuestionsSummary {
  examId: number;
  examTitle: string;
  courseId: number;
  totalScore: number;
  questionCount: number;
  questions: ExamQuestionItem[];
}
