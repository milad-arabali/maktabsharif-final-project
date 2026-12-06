package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.QuestionType;

import java.util.List;

public class StudentQuestionDto {

    private Long examQuestionId;
    private Long questionId;
    private String title;
    private String content;
    private QuestionType type;
    private Double defaultScore;
    private Integer questionOrder;
    private List<StudentOptionDto> options;

    // پاسخ ذخیره شده موقت دانشجو (برای بازیابی در صورت رفرش یا قطعی)
    private Long selectedOptionId;
    private String descriptiveAnswer;

    public static class StudentOptionDto {
        private Long id;
        private String text;
        private Integer optionOrder;

        public StudentOptionDto() {
        }

        public StudentOptionDto(Long id, String text, Integer optionOrder) {
            this.id = id;
            this.text = text;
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

        public Integer getOptionOrder() {
            return optionOrder;
        }

        public void setOptionOrder(Integer optionOrder) {
            this.optionOrder = optionOrder;
        }
    }

    public Long getExamQuestionId() {
        return examQuestionId;
    }

    public void setExamQuestionId(Long examQuestionId) {
        this.examQuestionId = examQuestionId;
    }

    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public QuestionType getType() {
        return type;
    }

    public void setType(QuestionType type) {
        this.type = type;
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

    public List<StudentOptionDto> getOptions() {
        return options;
    }

    public void setOptions(List<StudentOptionDto> options) {
        this.options = options;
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
