package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotNull;

public class SaveAnswerRequest {

    @NotNull(message = "شناسه سوال آزمون الزامی است")
    private Long examQuestionId;

    private Long selectedOptionId;

    private String descriptiveAnswer;

    public Long getExamQuestionId() {
        return examQuestionId;
    }

    public void setExamQuestionId(Long examQuestionId) {
        this.examQuestionId = examQuestionId;
    }

    public Long getSelectedOptionId() {
        return selectedOptionId;
    }

    public void setSelectedOptionId(Long selectedOptionId) {
        this.selectedOptionId = selectedOptionId;
    }

    public String getDescriptiveAnswer() {
        return descriptiveAnswer;
    }

    public void setDescriptiveAnswer(String descriptiveAnswer) {
        this.descriptiveAnswer = descriptiveAnswer;
    }
}
