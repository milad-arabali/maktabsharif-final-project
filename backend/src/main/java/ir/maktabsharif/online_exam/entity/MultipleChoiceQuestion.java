package ir.maktabsharif.online_exam.entity;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "multiple_choice_questions")
@PrimaryKeyJoinColumn(name = "question_id")
public class MultipleChoiceQuestion extends Question {

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("optionOrder ASC")
    private List<QuestionOption> options = new ArrayList<>();

    public MultipleChoiceQuestion() {
        super(QuestionType.MULTIPLE_CHOICE);
    }

    public List<QuestionOption> getOptions() {
        return options;
    }

    public void setOptions(List<QuestionOption> options) {
        this.options.clear();
        if (options != null) {
            for (QuestionOption opt : options) {
                opt.setQuestion(this);
                this.options.add(opt);
            }
        }
    }

    public void addOption(QuestionOption option) {
        option.setQuestion(this);
        this.options.add(option);
    }
}
