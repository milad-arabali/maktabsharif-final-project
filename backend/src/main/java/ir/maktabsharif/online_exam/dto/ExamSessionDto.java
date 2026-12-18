package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.SubmissionStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class ExamSessionDto {
    private Long submissionId;
    private Long examId;
    private String examTitle;
    private String courseTitle;
    private Integer durationMinutes;
    private SubmissionStatus status;
    private LocalDateTime startedAt;
    private LocalDateTime expiresAt;
    private long remainingSeconds;
    private Double totalScore;
    private List<StudentQuestionDto> questions;
}
