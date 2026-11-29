package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ExamRequest {

    @NotBlank(message = "عنوان آزمون الزامی است")
    @Size(max = 150, message = "عنوان آزمون حداکثر می‌تواند ۱۵۰ کاراکتر باشد")
    private String title;

    @Size(max = 1000, message = "توضیحات حداکثر می‌تواند ۱۰۰۰ کاراکتر باشد")
    private String description;

    @NotNull(message = "زمان آزمون بر اساس دقیقه الزامی است")
    @Min(value = 1, message = "مدت زمان آزمون حداقل باید ۱ دقیقه باشد")
    private Integer durationMinutes;

    public ExamRequest() {
    }

    public ExamRequest(String title, String description, Integer durationMinutes) {
        this.title = title;
        this.description = description;
        this.durationMinutes = durationMinutes;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }
}
