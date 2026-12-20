package ir.maktabsharif.online_exam.service;

import ir.maktabsharif.online_exam.dto.CourseDto;
import ir.maktabsharif.online_exam.dto.ExamDto;
import ir.maktabsharif.online_exam.dto.ExamRequest;
import ir.maktabsharif.online_exam.dto.PageResponse;
import ir.maktabsharif.online_exam.dto.UserDto;
import ir.maktabsharif.online_exam.entity.Course;
import ir.maktabsharif.online_exam.entity.Exam;
import ir.maktabsharif.online_exam.enums.Role;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.repository.CourseRepository;
import ir.maktabsharif.online_exam.repository.ExamQuestionRepository;
import ir.maktabsharif.online_exam.repository.ExamRepository;
import ir.maktabsharif.online_exam.repository.ExamSubmissionRepository;
import ir.maktabsharif.online_exam.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class TeacherService {

    private final CourseRepository courseRepository;
    private final ExamRepository examRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamSubmissionRepository examSubmissionRepository;
    private final UserRepository userRepository;

    public TeacherService(CourseRepository courseRepository,
                          ExamRepository examRepository,
                          ExamQuestionRepository examQuestionRepository,
                          ExamSubmissionRepository examSubmissionRepository,
                          UserRepository userRepository) {
        this.courseRepository = courseRepository;
        this.examRepository = examRepository;
        this.examQuestionRepository = examQuestionRepository;
        this.examSubmissionRepository = examSubmissionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<CourseDto> getTeacherCourses(Long teacherId, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<Course> coursePage = courseRepository.findByTeacherId(
                teacherId,
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"))
        );
        return PageResponse.fromPage(coursePage, this::mapCourseToDto);
    }

    @Transactional(readOnly = true)
    public CourseDto getTeacherCourseById(Long courseId, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره مورد نظر یافت نشد"));

        validateTeacherCourseAccess(course, teacherId);

        return mapCourseToDto(course);
    }

    @Transactional(readOnly = true)
    public PageResponse<ExamDto> getCourseExams(Long courseId, Long teacherId, int page, int size) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره مورد نظر یافت نشد"));

        validateTeacherCourseAccess(course, teacherId);

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<Exam> examPage = examRepository.findByCourseId(
                courseId,
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"))
        );
        return PageResponse.fromPage(examPage, this::mapExamToDto);
    }

    @Transactional(readOnly = true)
    public ExamDto getExamById(Long examId, Long teacherId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));

        validateTeacherExamAccess(exam, teacherId);

        return mapExamToDto(exam);
    }

    @Transactional
    public ExamDto createExam(Long courseId, Long teacherId, ExamRequest request) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره مورد نظر یافت نشد"));

        User teacher = validateTeacherCourseAccess(course, teacherId);

        Exam exam = Exam.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .durationMinutes(request.getDurationMinutes())
                .course(course)
                .teacher(teacher)
                .build();

        Exam saved = examRepository.save(exam);
        return mapExamToDto(saved);
    }

    @Transactional
    public ExamDto updateExam(Long examId, Long teacherId, ExamRequest request) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));

        validateTeacherExamAccess(exam, teacherId);

        exam.setTitle(request.getTitle());
        exam.setDescription(request.getDescription());
        exam.setDurationMinutes(request.getDurationMinutes());

        Exam updated = examRepository.save(exam);
        return mapExamToDto(updated);
    }

    @Transactional
    public void deleteExam(Long examId, Long teacherId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));

        validateTeacherExamAccess(exam, teacherId);

        examSubmissionRepository.deleteAll(
                examSubmissionRepository.findByExamIdOrderBySubmittedAtDesc(examId)
        );
        examQuestionRepository.deleteAll(
                examQuestionRepository.findByExamIdOrderByQuestionOrderAscIdAsc(examId)
        );
        examRepository.delete(exam);
    }

    private User validateTeacherCourseAccess(Course course, Long teacherId) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر یافت نشد"));

        if (teacher.getRole() == Role.ADMIN) {
            return teacher;
        }

        if (course.getTeacher() == null || !Objects.equals(course.getTeacher().getId(), teacherId)) {
            throw new IllegalArgumentException("شما استاد این دوره نیستید و دسترسی ندارید");
        }
        return teacher;
    }

    private void validateTeacherExamAccess(Exam exam, Long teacherId) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر یافت نشد"));

        if (teacher.getRole() == Role.ADMIN) {
            return;
        }

        if (exam.getTeacher() == null || !Objects.equals(exam.getTeacher().getId(), teacherId)) {
            throw new IllegalArgumentException("شما طراح این آزمون نیستید و به آن دسترسی ندارید");
        }
    }

    private CourseDto mapCourseToDto(Course c) {
        return CourseDto.fromEntity(c, false);
    }

    private ExamDto mapExamToDto(Exam e) {
        return ExamDto.builder()
                .id(e.getId())
                .title(e.getTitle())
                .description(e.getDescription())
                .durationMinutes(e.getDurationMinutes())
                .courseId(e.getCourse() != null ? e.getCourse().getId() : null)
                .courseTitle(e.getCourse() != null ? e.getCourse().getTitle() : null)
                .courseCode(e.getCourse() != null ? e.getCourse().getCourseCode() : null)
                .teacherId(e.getTeacher() != null ? e.getTeacher().getId() : null)
                .teacherName(e.getTeacher() != null ? (e.getTeacher().getFirstName() + " " + e.getTeacher().getLastName()) : null)
                .createdAt(e.getCreatedAt())
                .updatedAt(e.getUpdatedAt())
                .build();
    }
}
