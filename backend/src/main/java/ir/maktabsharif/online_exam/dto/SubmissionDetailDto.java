package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.SubmissionStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class SubmissionDetailDto {
    private Long submissionId;
    private Long examId;
    private String examTitle;
    private Long studentId;
    private String studentName;
    private String studentNationalCode;
    private SubmissionStatus status;
    private LocalDateTime submittedAt;
    private Double totalScore;
    private Double maxExamScore;
    private boolean graded;
    private List<StudentAnswerGradeDto> answers;
}
