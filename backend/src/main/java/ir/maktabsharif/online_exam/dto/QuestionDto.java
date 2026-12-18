package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.DescriptiveQuestion;
import ir.maktabsharif.online_exam.entity.MultipleChoiceQuestion;
import ir.maktabsharif.online_exam.entity.Question;
import ir.maktabsharif.online_exam.entity.QuestionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionDto {

    private Long id;
    private String title;
    private String content;
    private QuestionType type;
    private Long courseId;
    private String courseTitle;
    private Long teacherId;
    private List<QuestionOptionDto> options;
    private String sampleAnswer;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static QuestionDto fromEntity(Question q) {
        QuestionDto dto = QuestionDto.builder()
                .id(q.getId())
                .title(q.getTitle())
                .content(q.getContent())
                .type(q.getType())
                .courseId(q.getCourse() != null ? q.getCourse().getId() : null)
                .courseTitle(q.getCourse() != null ? q.getCourse().getTitle() : null)
                .teacherId(q.getTeacher() != null ? q.getTeacher().getId() : null)
                .createdAt(q.getCreatedAt())
                .updatedAt(q.getUpdatedAt())
                .build();

        if (q instanceof MultipleChoiceQuestion mcq) {
            dto.setOptions(mcq.getOptions().stream()
                    .map(opt -> new QuestionOptionDto(opt.getId(), opt.getText(), opt.isCorrect(), opt.getOptionOrder()))
                    .collect(Collectors.toList()));
        } else if (q instanceof DescriptiveQuestion dq) {
            dto.setSampleAnswer(dq.getSampleAnswer());
        }

        return dto;
    }
}
