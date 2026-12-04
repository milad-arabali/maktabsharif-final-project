package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class UpdateScoreRequest {

    @NotNull(message = "نمره پیش‌فرض الزامی است")
    @Positive(message = "نمره پیش‌فرض باید عددی مثبت باشد")
    private Double defaultScore;

    public UpdateScoreRequest() {
    }

    public Double getDefaultScore() {
        return defaultScore;
    }

    public void setDefaultScore(Double defaultScore) {
        this.defaultScore = defaultScore;
    }
}
