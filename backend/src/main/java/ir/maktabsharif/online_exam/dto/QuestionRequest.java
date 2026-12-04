package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.QuestionType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

public class QuestionRequest {

    @NotBlank(message = "عنوان کوتاه سوال الزامی است")
    @Size(max = 150, message = "عنوان سوال حداکثر می‌تواند ۱۵۰ کاراکتر باشد")
    private String title;

    @NotBlank(message = "صورت سوال الزامی است")
    @Size(max = 3000, message = "صورت سوال حداکثر می‌تواند ۳۰۰۰ کاراکتر باشد")
    private String content;

    @NotNull(message = "نوع سوال الزامی است")
    private QuestionType type;

    // برای سوالات چند گزینه‌ای
    @Valid
    private List<QuestionOptionDto> options;

    // برای سوالات تشریحی (اختیاری)
    @Size(max = 3000, message = "پاسخ نمونه حداکثر می‌تواند ۳۰۰۰ کاراکتر باشد")
    private String sampleAnswer;

    // نمره پیش‌فرض هنگام افزودن مستقیم به یک آزمون (اختیاری، پیش‌فرض ۱)
    @Positive(message = "نمره پیش‌فرض باید عددی مثبت باشد")
    private Double defaultScore;

    public QuestionRequest() {
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public QuestionType getType() {
        return type;
    }

    public void setType(QuestionType type) {
        this.type = type;
    }

    public List<QuestionOptionDto> getOptions() {
        return options;
    }

    public void setOptions(List<QuestionOptionDto> options) {
        this.options = options;
    }

    public String getSampleAnswer() {
        return sampleAnswer;
    }

    public void setSampleAnswer(String sampleAnswer) {
        this.sampleAnswer = sampleAnswer;
    }

    public Double getDefaultScore() {
        return defaultScore;
    }

    public void setDefaultScore(Double defaultScore) {
        this.defaultScore = defaultScore;
    }
}
