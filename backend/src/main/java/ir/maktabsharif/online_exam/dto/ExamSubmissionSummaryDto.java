package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.SubmissionStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ExamSubmissionSummaryDto {
    private Long submissionId;
    private Long examId;
    private Long studentId;
    private String studentName;
    private String studentUsername;
    private String studentNationalCode;
    private SubmissionStatus status;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;
    private Double totalScore;
    private Double maxExamScore;
    private boolean graded;
}
