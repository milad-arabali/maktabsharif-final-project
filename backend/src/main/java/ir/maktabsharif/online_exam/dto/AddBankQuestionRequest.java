package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class AddBankQuestionRequest {

    @NotNull(message = "شناسه سوال الزامی است")
    private Long questionId;

    @NotNull(message = "نمره پیش‌فرض الزامی است")
    @Positive(message = "نمره پیش‌فرض باید عددی مثبت باشد")
    private Double defaultScore = 1.0;

    public AddBankQuestionRequest() {
    }

    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public Double getDefaultScore() {
        return defaultScore;
    }

    public void setDefaultScore(Double defaultScore) {
        this.defaultScore = defaultScore;
    }
}
