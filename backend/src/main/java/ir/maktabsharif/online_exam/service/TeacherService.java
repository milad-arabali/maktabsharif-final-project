package ir.maktabsharif.online_exam.service;

import ir.maktabsharif.online_exam.dto.CourseDto;
import ir.maktabsharif.online_exam.dto.ExamDto;
import ir.maktabsharif.online_exam.dto.ExamRequest;
import ir.maktabsharif.online_exam.dto.UserDto;
import ir.maktabsharif.online_exam.entity.Course;
import ir.maktabsharif.online_exam.entity.Exam;
import ir.maktabsharif.online_exam.entity.Role;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.repository.CourseRepository;
import ir.maktabsharif.online_exam.repository.ExamRepository;
import ir.maktabsharif.online_exam.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class TeacherService {

    private final CourseRepository courseRepository;
    private final ExamRepository examRepository;
    private final UserRepository userRepository;

    public TeacherService(CourseRepository courseRepository, ExamRepository examRepository, UserRepository userRepository) {
        this.courseRepository = courseRepository;
        this.examRepository = examRepository;
        this.userRepository = userRepository;
    }

    /**
     * لیست دوره‌هایی که استاد در آن‌ها تدریس می‌کند
     */
    @Transactional(readOnly = true)
    public List<CourseDto> getTeacherCourses(Long teacherId) {
        return courseRepository.findByTeacherId(teacherId)
                .stream()
                .map(this::mapCourseToDto)
                .collect(Collectors.toList());
    }

    /**
     * مشاهده یک دوره خاص که استاد به آن دسترسی دارد
     */
    @Transactional(readOnly = true)
    public CourseDto getTeacherCourseById(Long courseId, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره مورد نظر یافت نشد"));

        validateTeacherCourseAccess(course, teacherId);

        return mapCourseToDto(course);
    }

    /**
     * مشاهده لیست آزمون‌های یک دوره خاص توسط استاد
     */
    @Transactional(readOnly = true)
    public List<ExamDto> getCourseExams(Long courseId, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره مورد نظر یافت نشد"));

        validateTeacherCourseAccess(course, teacherId);

        return examRepository.findByCourseId(courseId)
                .stream()
                .map(this::mapExamToDto)
                .collect(Collectors.toList());
    }

    /**
     * دریافت جزئیات یک آزمون خاص
     */
    @Transactional(readOnly = true)
    public ExamDto getExamById(Long examId, Long teacherId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));

        validateTeacherExamAccess(exam, teacherId);

        return mapExamToDto(exam);
    }

    /**
     * تعریف آزمون جدید برای یک دوره توسط استاد
     */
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

    /**
     * ویرایش آزمون توسط استاد
     */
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

    /**
     * حذف آزمون توسط استاد
     */
    @Transactional
    public void deleteExam(Long examId, Long teacherId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));

        validateTeacherExamAccess(exam, teacherId);

        examRepository.delete(exam);
    }

    // --- Helper Validation Methods ---

    private User validateTeacherCourseAccess(Course course, Long teacherId) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر یافت نشد"));

        // اگر کاربر ادمین باشد اجازه دسترسی دارد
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
        UserDto teacherDto = null;
        if (c.getTeacher() != null) {
            teacherDto = UserDto.builder()
                    .id(c.getTeacher().getId())
                    .username(c.getTeacher().getUsername())
                    .firstName(c.getTeacher().getFirstName())
                    .lastName(c.getTeacher().getLastName())
                    .email(c.getTeacher().getEmail())
                    .nationalCode(c.getTeacher().getNationalCode())
                    .role(c.getTeacher().getRole())
                    .status(c.getTeacher().getStatus())
                    .build();
        }

        return CourseDto.builder()
                .id(c.getId())
                .title(c.getTitle())
                .courseCode(c.getCourseCode())
                .startDate(c.getStartDate())
                .endDate(c.getEndDate())
                .description(c.getDescription())
                .teacher(teacherDto)
                .studentCount(c.getStudents() != null ? c.getStudents().size() : 0)
                .createdAt(c.getCreatedAt())
                .build();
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
