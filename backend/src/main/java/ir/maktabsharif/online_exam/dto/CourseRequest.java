package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class CourseRequest {

    @NotBlank(message = "عنوان دوره الزامی است")
    private String title;

    @NotBlank(message = "شناسه یکتای دوره الزامی است")
    private String courseCode;

    @NotNull(message = "تاریخ شروع دوره الزامی است")
    private LocalDate startDate;

    @NotNull(message = "تاریخ پایان دوره الزامی است")
    private LocalDate endDate;

    private String description;

    private Long teacherId;
}
