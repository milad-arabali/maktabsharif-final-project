package ir.maktabsharif.online_exam.repository;

import ir.maktabsharif.online_exam.entity.StudentAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentAnswerRepository extends JpaRepository<StudentAnswer, Long> {

    Optional<StudentAnswer> findBySubmissionIdAndExamQuestionId(Long submissionId, Long examQuestionId);

    List<StudentAnswer> findBySubmissionId(Long submissionId);

    void deleteByExamQuestionId(Long examQuestionId);
}
