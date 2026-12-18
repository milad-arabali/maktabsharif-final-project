package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SaveAnswerRequest {

    @NotNull(message = "شناسه سوال آزمون الزامی است")
    private Long examQuestionId;

    private Long selectedOptionId;
    private String descriptiveAnswer;
}
