package ir.maktabsharif.online_exam.entity;

import jakarta.persistence.*;

@Entity
@Table(
        name = "exam_questions",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"exam_id", "question_id"})
        }
)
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

    // نمره پیش‌فرض این سوال فقط برای این آزمون خاص
    @Column(nullable = false)
    private Double defaultScore = 1.0;

    @Column(nullable = false)
    private Integer questionOrder = 0;

    public ExamQuestion() {
    }

    public ExamQuestion(Exam exam, Question question, Double defaultScore, Integer questionOrder) {
        this.exam = exam;
        this.question = question;
        this.defaultScore = defaultScore;
        this.questionOrder = questionOrder;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Exam getExam() {
        return exam;
    }

    public void setExam(Exam exam) {
        this.exam = exam;
    }

    public Question getQuestion() {
        return question;
    }

    public void setQuestion(Question question) {
        this.question = question;
    }

    public Double getDefaultScore() {
        return defaultScore;
    }

    public void setDefaultScore(Double defaultScore) {
        this.defaultScore = defaultScore;
    }

    public Integer getQuestionOrder() {
        return questionOrder;
    }

    public void setQuestionOrder(Integer questionOrder) {
        this.questionOrder = questionOrder;
    }
}
