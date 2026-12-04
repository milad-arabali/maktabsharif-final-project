package ir.maktabsharif.online_exam.repository;

import ir.maktabsharif.online_exam.entity.ExamQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamQuestionRepository extends JpaRepository<ExamQuestion, Long> {

    List<ExamQuestion> findByExamIdOrderByQuestionOrderAscIdAsc(Long examId);

    boolean existsByExamIdAndQuestionId(Long examId, Long questionId);

    Optional<ExamQuestion> findByExamIdAndQuestionId(Long examId, Long questionId);

    boolean existsByQuestionId(Long questionId);

    long countByExamId(Long examId);
}
