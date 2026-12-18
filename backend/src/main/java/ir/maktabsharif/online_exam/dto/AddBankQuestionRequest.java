package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class AddBankQuestionRequest {

    @NotNull(message = "شناسه سوال الزامی است")
    private Long questionId;

    @NotNull(message = "نمره پیش‌فرض الزامی است")
    @Positive(message = "نمره پیش‌فرض باید عددی مثبت باشد")
    private Double defaultScore = 1.0;
}
