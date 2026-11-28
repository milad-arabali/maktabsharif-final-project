package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class CourseRequest {

    @NotBlank(message = "عنوان دوره الزامی است")
    private String title;

    @NotBlank(message = "شناسه یکتای دوره الزامی است")
    private String courseCode;

    @NotNull(message = "تاریخ شروع الزامی است")
    private LocalDate startDate;

    @NotNull(message = "تاریخ پایان الزامی است")
    private LocalDate endDate;

    private String description;

    private Long teacherId;

    public CourseRequest() {
    }

    public CourseRequest(String title, String courseCode, LocalDate startDate, LocalDate endDate, String description, Long teacherId) {
        this.title = title;
        this.courseCode = courseCode;
        this.startDate = startDate;
        this.endDate = endDate;
        this.description = description;
        this.teacherId = teacherId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Long getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(Long teacherId) {
        this.teacherId = teacherId;
    }
}
