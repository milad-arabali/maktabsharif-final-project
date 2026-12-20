package ir.maktabsharif.online_exam.repository;

import ir.maktabsharif.online_exam.entity.ExamSubmission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamSubmissionRepository extends JpaRepository<ExamSubmission, Long> {

    Optional<ExamSubmission> findByExamIdAndStudentId(Long examId, Long studentId);

    List<ExamSubmission> findByExamIdOrderBySubmittedAtDesc(Long examId);

    Page<ExamSubmission> findByExamIdOrderBySubmittedAtDesc(Long examId, Pageable pageable);

    List<ExamSubmission> findByStudentId(Long studentId);
}
