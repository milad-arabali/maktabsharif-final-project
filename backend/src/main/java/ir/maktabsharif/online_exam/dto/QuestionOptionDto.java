package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuestionOptionDto {

    private Long id;

    @NotBlank(message = "متن گزینه نمی‌تواند خالی باشد")
    private String text;

    private boolean isCorrect;
    private Integer optionOrder;
}
