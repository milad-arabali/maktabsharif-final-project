package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExamRequest {

    @NotBlank(message = "عنوان آزمون الزامی است")
    @Size(max = 150, message = "عنوان آزمون حداکثر می‌تواند ۱۵۰ کاراکتر باشد")
    private String title;

    @Size(max = 1000, message = "توضیحات حداکثر می‌تواند ۱۰۰۰ کاراکتر باشد")
    private String description;

    @NotNull(message = "زمان آزمون بر اساس دقیقه الزامی است")
    @Min(value = 1, message = "مدت زمان آزمون حداقل باید ۱ دقیقه باشد")
    private Integer durationMinutes;
}
