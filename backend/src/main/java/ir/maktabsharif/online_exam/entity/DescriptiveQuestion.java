package ir.maktabsharif.online_exam.entity;

import ir.maktabsharif.online_exam.enums.*;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "descriptive_questions")
@PrimaryKeyJoinColumn(name = "question_id")
@Getter
@Setter
public class DescriptiveQuestion extends Question {

    @Column(length = 3000)
    private String sampleAnswer;

    public DescriptiveQuestion() {
        super(QuestionType.DESCRIPTIVE);
    }
}
