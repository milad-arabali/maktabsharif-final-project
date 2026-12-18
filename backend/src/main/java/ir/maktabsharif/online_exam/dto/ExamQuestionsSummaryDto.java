package ir.maktabsharif.online_exam.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExamQuestionsSummaryDto {
    private Long examId;
    private String examTitle;
    private Long courseId;
    private Double totalScore;
    private int questionCount;
    private List<ExamQuestionDto> questions;
}
