package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.QuestionType;
import lombok.Data;

@Data
public class StudentAnswerGradeDto {
    private Long answerId;
    private Long examQuestionId;
    private String questionTitle;
    private String questionContent;
    private QuestionType questionType;
    private Double defaultScore;
    private Long selectedOptionId;
    private String selectedOptionText;
    private String correctOptionText;
    private Boolean isCorrectOption;
    private String descriptiveAnswer;
    private String sampleAnswer;
    private Double earnedScore;
}
