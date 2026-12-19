package ir.maktabsharif.online_exam.entity;

import ir.maktabsharif.online_exam.enums.*;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "multiple_choice_questions")
@PrimaryKeyJoinColumn(name = "question_id")
@Getter
@Setter
public class MultipleChoiceQuestion extends Question {

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("optionOrder ASC")
    private List<QuestionOption> options = new ArrayList<>();

    public MultipleChoiceQuestion() {
        super(QuestionType.MULTIPLE_CHOICE);
    }

    public void addOption(QuestionOption option) {
        option.setQuestion(this);
        this.options.add(option);
    }
}
