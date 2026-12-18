package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.QuestionType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class QuestionRequest {

    @NotBlank(message = "عنوان کوتاه سوال الزامی است")
    @Size(max = 150, message = "عنوان سوال حداکثر می‌تواند ۱۵۰ کاراکتر باشد")
    private String title;

    @NotBlank(message = "صورت سوال الزامی است")
    @Size(max = 3000, message = "صورت سوال حداکثر می‌تواند ۳۰۰۰ کاراکتر باشد")
    private String content;

    @NotNull(message = "نوع سوال الزامی است")
    private QuestionType type;

    @Valid
    private List<QuestionOptionDto> options;

    @Size(max = 3000, message = "پاسخ نمونه حداکثر می‌تواند ۳۰۰۰ کاراکتر باشد")
    private String sampleAnswer;

    @Positive(message = "نمره پیش‌فرض باید عددی مثبت باشد")
    private Double defaultScore;
}
