package ir.maktabsharif.online_exam.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "exam_questions",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"exam_id", "question_id"})
        }
)
@Getter
@Setter
@NoArgsConstructor
public class ExamQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(nullable = false)
    private Double defaultScore = 1.0;

    @Column(nullable = false)
    private Integer questionOrder = 0;

    public ExamQuestion(Exam exam, Question question, Double defaultScore, Integer questionOrder) {
        this.exam = exam;
        this.question = question;
        this.defaultScore = defaultScore;
        this.questionOrder = questionOrder;
    }
}
