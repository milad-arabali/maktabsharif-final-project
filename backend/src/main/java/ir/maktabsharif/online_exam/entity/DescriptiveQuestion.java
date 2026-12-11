package ir.maktabsharif.online_exam.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "descriptive_questions")
@PrimaryKeyJoinColumn(name = "question_id")
public class DescriptiveQuestion extends Question {

    @Column(length = 3000)
    private String sampleAnswer;

    public DescriptiveQuestion() {
        super(QuestionType.DESCRIPTIVE);
    }

    public String getSampleAnswer() {
        return sampleAnswer;
    }

    public void setSampleAnswer(String sampleAnswer) {
        this.sampleAnswer = sampleAnswer;
    }
}
