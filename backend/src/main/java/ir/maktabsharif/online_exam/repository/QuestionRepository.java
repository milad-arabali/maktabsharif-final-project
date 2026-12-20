package ir.maktabsharif.online_exam.repository;

import ir.maktabsharif.online_exam.entity.Question;
import ir.maktabsharif.online_exam.enums.QuestionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {

    List<Question> findByCourseIdAndTeacherIdOrderByCreatedAtDesc(Long courseId, Long teacherId);

    List<Question> findByCourseIdOrderByCreatedAtDesc(Long courseId);

    @Query("SELECT q FROM Question q WHERE q.course.id = :courseId " +
           "AND (:type IS NULL OR q.type = :type) " +
           "AND (:search IS NULL OR LOWER(q.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')) OR LOWER(q.content) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))) " +
           "ORDER BY q.createdAt DESC")
    List<Question> searchCourseQuestionBank(@Param("courseId") Long courseId,
                                            @Param("type") QuestionType type,
                                            @Param("search") String search);

    @Query("SELECT q FROM Question q WHERE q.course.id = :courseId " +
           "AND (:type IS NULL OR q.type = :type) " +
           "AND (:search IS NULL OR LOWER(q.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')) OR LOWER(q.content) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))) " +
           "ORDER BY q.createdAt DESC")
    Page<Question> searchCourseQuestionBank(@Param("courseId") Long courseId,
                                            @Param("type") QuestionType type,
                                            @Param("search") String search,
                                            Pageable pageable);
}
