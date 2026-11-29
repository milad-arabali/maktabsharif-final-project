package ir.maktabsharif.online_exam.repository;

import ir.maktabsharif.online_exam.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, Long> {

    List<Exam> findByCourseId(Long courseId);

    List<Exam> findByTeacherId(Long teacherId);

    List<Exam> findByCourseIdAndTeacherId(Long courseId, Long teacherId);
}
