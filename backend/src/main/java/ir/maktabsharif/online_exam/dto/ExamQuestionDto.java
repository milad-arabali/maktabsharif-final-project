package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.ExamQuestion;

public class ExamQuestionDto {

    private Long examQuestionId;
    private Long examId;
    private Double defaultScore;
    private Integer questionOrder;
    private QuestionDto question;

    public ExamQuestionDto() {
    }

    public static ExamQuestionDto fromEntity(ExamQuestion eq) {
        ExamQuestionDto dto = new ExamQuestionDto();
        dto.setExamQuestionId(eq.getId());
        dto.setExamId(eq.getExam() != null ? eq.getExam().getId() : null);
        dto.setDefaultScore(eq.getDefaultScore());
        dto.setQuestionOrder(eq.getQuestionOrder());
        dto.setQuestion(QuestionDto.fromEntity(eq.getQuestion()));
        return dto;
    }

    public Long getExamQuestionId() {
        return examQuestionId;
    }

    public void setExamQuestionId(Long examQuestionId) {
        this.examQuestionId = examQuestionId;
    }

    public Long getExamId() {
        return examId;
    }

    public void setExamId(Long examId) {
        this.examId = examId;
    }

    public Double getDefaultScore() {
        return defaultScore;
    }

    public void setDefaultScore(Double defaultScore) {
        this.defaultScore = defaultScore;
    }

    public Integer getQuestionOrder() {
        return questionOrder;
    }

    public void setQuestionOrder(Integer questionOrder) {
        this.questionOrder = questionOrder;
    }

    public QuestionDto getQuestion() {
        return question;
    }

    public void setQuestion(QuestionDto question) {
        this.question = question;
    }
}
