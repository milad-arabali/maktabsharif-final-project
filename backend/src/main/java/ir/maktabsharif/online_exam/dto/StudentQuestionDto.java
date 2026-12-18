package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.QuestionType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
public class StudentQuestionDto {

    private Long examQuestionId;
    private Long questionId;
    private String title;
    private String content;
    private QuestionType type;
    private Double defaultScore;
    private Integer questionOrder;
    private List<StudentOptionDto> options;
    private Long selectedOptionId;
    private String descriptiveAnswer;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StudentOptionDto {
        private Long id;
        private String text;
        private Integer optionOrder;
    }
}
