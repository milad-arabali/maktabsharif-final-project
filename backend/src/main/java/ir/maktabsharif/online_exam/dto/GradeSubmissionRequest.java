package ir.maktabsharif.online_exam.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class GradeSubmissionRequest {

    @NotEmpty(message = "لیست نمرات نمی‌تواند خالی باشد")
    @Valid
    private List<AnswerScoreItem> scores;

    @Data
    public static class AnswerScoreItem {
        @NotNull(message = "شناسه سوال آزمون الزامی است")
        private Long examQuestionId;

        @NotNull(message = "نمره الزامی است")
        @Min(value = 0, message = "نمره نمی‌تواند منفی باشد")
        private Double score;
    }
}
