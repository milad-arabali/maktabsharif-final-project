package ir.maktabsharif.online_exam.dto;

import java.util.List;

public class ExamQuestionsSummaryDto {

    private Long examId;
    private String examTitle;
    private Long courseId;
    private Double totalScore;
    private int questionCount;
    private List<ExamQuestionDto> questions;

    public ExamQuestionsSummaryDto() {
    }

    public ExamQuestionsSummaryDto(Long examId, String examTitle, Long courseId, Double totalScore, int questionCount, List<ExamQuestionDto> questions) {
        this.examId = examId;
        this.examTitle = examTitle;
        this.courseId = courseId;
        this.totalScore = totalScore;
        this.questionCount = questionCount;
        this.questions = questions;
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

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Double getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(Double totalScore) {
        this.totalScore = totalScore;
    }

    public int getQuestionCount() {
        return questionCount;
    }

    public void setQuestionCount(int questionCount) {
        this.questionCount = questionCount;
    }

    public List<ExamQuestionDto> getQuestions() {
        return questions;
    }

    public void setQuestions(List<ExamQuestionDto> questions) {
        this.questions = questions;
    }
}
