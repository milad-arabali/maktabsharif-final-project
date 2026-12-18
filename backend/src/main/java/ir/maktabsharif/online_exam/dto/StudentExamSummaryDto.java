package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.SubmissionStatus;
import lombok.Data;

@Data
public class StudentExamSummaryDto {

    private Long id;
    private String title;
    private String description;
    private Integer durationMinutes;
    private Long courseId;
    private String courseTitle;
    private int questionCount;
    private Double totalScore;
    private String attemptStatus;
    private Double earnedScore;
    private boolean graded;

    public void setAttemptStatusFromEnum(SubmissionStatus status) {
        this.attemptStatus = status != null ? status.name() : "NOT_STARTED";
    }
}
