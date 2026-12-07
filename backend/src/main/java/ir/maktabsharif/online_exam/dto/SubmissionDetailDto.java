package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.SubmissionStatus;

import java.time.LocalDateTime;
import java.util.List;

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

    public Long getSubmissionId() {
        return submissionId;
    }

    public void setSubmissionId(Long submissionId) {
        this.submissionId = submissionId;
    }

    public Long getExamId() {
        return examId;
    }

    public void setExamId(Long examId) {
        this.examId = examId;
    }

    public String getExamTitle() {
        return examTitle;
    }

    public void setExamTitle(String examTitle) {
        this.examTitle = examTitle;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getStudentNationalCode() {
        return studentNationalCode;
    }

    public void setStudentNationalCode(String studentNationalCode) {
        this.studentNationalCode = studentNationalCode;
    }

    public SubmissionStatus getStatus() {
        return status;
    }

    public void setStatus(SubmissionStatus status) {
        this.status = status;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public Double getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(Double totalScore) {
        this.totalScore = totalScore;
    }

    public Double getMaxExamScore() {
        return maxExamScore;
    }

    public void setMaxExamScore(Double maxExamScore) {
        this.maxExamScore = maxExamScore;
    }

    public boolean isGraded() {
        return graded;
    }

    public void setGraded(boolean graded) {
        this.graded = graded;
    }

    public List<StudentAnswerGradeDto> getAnswers() {
        return answers;
    }

    public void setAnswers(List<StudentAnswerGradeDto> answers) {
        this.answers = answers;
    }
}
