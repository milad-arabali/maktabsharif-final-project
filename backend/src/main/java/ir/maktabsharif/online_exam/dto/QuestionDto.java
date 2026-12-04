package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.DescriptiveQuestion;
import ir.maktabsharif.online_exam.entity.MultipleChoiceQuestion;
import ir.maktabsharif.online_exam.entity.Question;
import ir.maktabsharif.online_exam.entity.QuestionType;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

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

    public QuestionDto() {
    }

    public static QuestionDto fromEntity(Question q) {
        QuestionDto dto = new QuestionDto();
        dto.setId(q.getId());
        dto.setTitle(q.getTitle());
        dto.setContent(q.getContent());
        dto.setType(q.getType());
        dto.setCourseId(q.getCourse() != null ? q.getCourse().getId() : null);
        dto.setCourseTitle(q.getCourse() != null ? q.getCourse().getTitle() : null);
        dto.setTeacherId(q.getTeacher() != null ? q.getTeacher().getId() : null);
        dto.setCreatedAt(q.getCreatedAt());
        dto.setUpdatedAt(q.getUpdatedAt());

        if (q instanceof MultipleChoiceQuestion mcq) {
            List<QuestionOptionDto> optionDtos = mcq.getOptions().stream()
                    .map(opt -> new QuestionOptionDto(opt.getId(), opt.getText(), opt.isCorrect(), opt.getOptionOrder()))
                    .collect(Collectors.toList());
            dto.setOptions(optionDtos);
        } else if (q instanceof DescriptiveQuestion dq) {
            dto.setSampleAnswer(dq.getSampleAnswer());
        }

        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public void setCourseTitle(String courseTitle) {
        this.courseTitle = courseTitle;
    }

    public Long getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(Long teacherId) {
        this.teacherId = teacherId;
    }

    public List<QuestionOptionDto> getOptions() {
        return options;
    }

    public void setOptions(List<QuestionOptionDto> options) {
        this.options = options;
    }

    public String getSampleAnswer() {
        return sampleAnswer;
    }

    public void setSampleAnswer(String sampleAnswer) {
        this.sampleAnswer = sampleAnswer;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
