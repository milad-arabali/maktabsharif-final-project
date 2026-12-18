package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.ExamQuestion;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamQuestionDto {

    private Long examQuestionId;
    private Long examId;
    private Double defaultScore;
    private Integer questionOrder;
    private QuestionDto question;

    public static ExamQuestionDto fromEntity(ExamQuestion eq) {
        return ExamQuestionDto.builder()
                .examQuestionId(eq.getId())
                .examId(eq.getExam() != null ? eq.getExam().getId() : null)
                .defaultScore(eq.getDefaultScore())
                .questionOrder(eq.getQuestionOrder())
                .question(QuestionDto.fromEntity(eq.getQuestion()))
                .build();
    }
}
