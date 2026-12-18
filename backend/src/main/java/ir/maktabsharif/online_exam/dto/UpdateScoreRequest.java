package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class UpdateScoreRequest {

    @NotNull(message = "نمره پیش‌فرض الزامی است")
    @Positive(message = "نمره پیش‌فرض باید عددی مثبت باشد")
    private Double defaultScore;
}
