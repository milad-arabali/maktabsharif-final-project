package ir.maktabsharif.online_exam.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class GradeSubmissionRequest {

    @NotEmpty(message = "لیست نمرات نمی‌تواند خالی باشد")
    @Valid
    private List<AnswerScoreItem> scores;

    public static class AnswerScoreItem {
        @NotNull(message = "شناسه سوال آزمون الزامی است")
        private Long examQuestionId;

        @NotNull(message = "نمره الزامی است")
        @Min(value = 0, message = "نمره نمی‌تواند منفی باشد")
        private Double score;

        public Long getExamQuestionId() {
            return examQuestionId;
        }

        public void setExamQuestionId(Long examQuestionId) {
            this.examQuestionId = examQuestionId;
        }

        public Double getScore() {
            return score;
        }

        public void setScore(Double score) {
            this.score = score;
        }
    }

    public List<AnswerScoreItem> getScores() {
        return scores;
    }

    public void setScores(List<AnswerScoreItem> scores) {
        this.scores = scores;
    }
}
