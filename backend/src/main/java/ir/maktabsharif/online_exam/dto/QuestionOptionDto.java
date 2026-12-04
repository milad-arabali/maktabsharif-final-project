package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotBlank;

public class QuestionOptionDto {

    private Long id;

    @NotBlank(message = "متن گزینه نمی‌تواند خالی باشد")
    private String text;

    private boolean isCorrect;
    private Integer optionOrder;

    public QuestionOptionDto() {
    }

    public QuestionOptionDto(Long id, String text, boolean isCorrect, Integer optionOrder) {
        this.id = id;
        this.text = text;
        this.isCorrect = isCorrect;
        this.optionOrder = optionOrder;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public boolean isCorrect() {
        return isCorrect;
    }

    public void setCorrect(boolean correct) {
        isCorrect = correct;
    }

    public Integer getOptionOrder() {
        return optionOrder;
    }

    public void setOptionOrder(Integer optionOrder) {
        this.optionOrder = optionOrder;
    }
}
