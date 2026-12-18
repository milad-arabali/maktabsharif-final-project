package ir.maktabsharif.online_exam.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "question_options")
@Getter
@Setter
@NoArgsConstructor
public class QuestionOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000)
    private String text;

    @Column(nullable = false)
    private boolean isCorrect = false;

    @Column(nullable = false)
    private Integer optionOrder = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private MultipleChoiceQuestion question;

    public QuestionOption(String text, boolean isCorrect, Integer optionOrder, MultipleChoiceQuestion question) {
        this.text = text;
        this.isCorrect = isCorrect;
        this.optionOrder = optionOrder;
        this.question = question;
    }
}
