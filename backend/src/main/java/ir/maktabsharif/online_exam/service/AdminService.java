package ir.maktabsharif.online_exam.service;

import ir.maktabsharif.online_exam.dto.CourseDto;
import ir.maktabsharif.online_exam.dto.CourseRequest;
import ir.maktabsharif.online_exam.dto.ExamDto;
import ir.maktabsharif.online_exam.dto.PageResponse;
import ir.maktabsharif.online_exam.dto.UpdateUserRequest;
import ir.maktabsharif.online_exam.dto.UserDto;
import ir.maktabsharif.online_exam.entity.Course;
import ir.maktabsharif.online_exam.entity.Exam;
import ir.maktabsharif.online_exam.entity.ExamSubmission;
import ir.maktabsharif.online_exam.entity.Question;
import ir.maktabsharif.online_exam.enums.Role;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.enums.UserStatus;
import ir.maktabsharif.online_exam.repository.CourseRepository;
import ir.maktabsharif.online_exam.repository.ExamQuestionRepository;
import ir.maktabsharif.online_exam.repository.ExamRepository;
import ir.maktabsharif.online_exam.repository.ExamSubmissionRepository;
import ir.maktabsharif.online_exam.repository.QuestionRepository;
import ir.maktabsharif.online_exam.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final ExamRepository examRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamSubmissionRepository examSubmissionRepository;
    private final QuestionRepository questionRepository;
    private final PasswordEncoder passwordEncoder;

    public PageResponse<UserDto> getAllUsers(Role role, UserStatus status, String search, int page, int size) {
        String normalizedSearch = (search != null && !search.trim().isEmpty())
                ? search.trim().replaceAll("\\s+", " ").replace('ي', 'ی').replace('ك', 'ک')
                : null;
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<User> userPage = userRepository.searchUsers(
                role,
                status,
                normalizedSearch,
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"))
        );
        return PageResponse.fromPage(userPage, UserDto::fromEntity);
    }

    @Transactional
    public UserDto approveUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر با این شناسه یافت نشد"));

        user.setStatus(UserStatus.APPROVED);
        return UserDto.fromEntity(userRepository.save(user));
    }

    @Transactional
    public UserDto rejectUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر با این شناسه یافت نشد"));

        user.setStatus(UserStatus.REJECTED);
        return UserDto.fromEntity(userRepository.save(user));
    }

    @Transactional
    public UserDto updateUser(Long userId, UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر با این شناسه یافت نشد"));

        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getEmail() != null) user.setEmail(request.getEmail());
        if (request.getNationalCode() != null) user.setNationalCode(request.getNationalCode());
        if (request.getRole() != null) user.setRole(request.getRole());
        if (request.getStatus() != null) user.setStatus(request.getStatus());

        return UserDto.fromEntity(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر با این شناسه یافت نشد"));

        if (user.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("حذف مدیر سامانه امکان‌پذیر نیست");
        }

        List<Course> teachingCourses = courseRepository.findByTeacherId(userId);
        for (Course course : teachingCourses) {
            course.setTeacher(null);
            courseRepository.save(course);
        }

        List<Exam> createdExams = examRepository.findByTeacherId(userId);
        if (!createdExams.isEmpty()) {
            User adminFallback = userRepository.findByRole(Role.ADMIN).stream()
                    .findFirst()
                    .orElseThrow(() -> new IllegalStateException("مدیر سامانه یافت نشد"));
            for (Exam exam : createdExams) {
                exam.setTeacher(adminFallback);
                examRepository.save(exam);
            }
        }

        List<Question> createdQuestions = questionRepository.findAll().stream()
                .filter(q -> q.getTeacher() != null && q.getTeacher().getId().equals(userId))
                .collect(Collectors.toList());
        if (!createdQuestions.isEmpty()) {
            User adminFallback = userRepository.findByRole(Role.ADMIN).stream()
                    .findFirst()
                    .orElseThrow(() -> new IllegalStateException("مدیر سامانه یافت نشد"));
            for (Question q : createdQuestions) {
                q.setTeacher(adminFallback);
                questionRepository.save(q);
            }
        }

        List<ExamSubmission> submissions = examSubmissionRepository.findByStudentId(userId);
        if (!submissions.isEmpty()) {
            examSubmissionRepository.deleteAll(submissions);
        }

        List<Course> enrolledCourses = courseRepository.findCoursesByStudentId(userId);
        for (Course course : enrolledCourses) {
            course.getStudents().remove(user);
            courseRepository.save(course);
        }

        userRepository.delete(user);
    }

    @Transactional
    public void resetPasswordToNationalCode(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر با این شناسه یافت نشد"));

        if (user.getNationalCode() == null || user.getNationalCode().isBlank()) {
            throw new IllegalArgumentException("کد ملی برای این کاربر ثبت نشده است");
        }

        user.setPassword(passwordEncoder.encode(user.getNationalCode().trim()));
        userRepository.save(user);
    }

    public PageResponse<CourseDto> getAllCourses(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<Course> coursePage = courseRepository.findAll(
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"))
        );
        return PageResponse.fromPage(coursePage, c -> CourseDto.fromEntity(c, false));
    }

    public CourseDto getCourseById(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره با این شناسه یافت نشد"));
        return CourseDto.fromEntity(course, true);
    }

    @Transactional
    public CourseDto createCourse(CourseRequest request) {
        if (courseRepository.existsByCourseCode(request.getCourseCode())) {
            throw new IllegalArgumentException("دوره دیگری با این شناسه یکتا قبلاً تعریف شده است");
        }

        User teacher = null;
        if (request.getTeacherId() != null) {
            teacher = userRepository.findById(request.getTeacherId())
                    .orElseThrow(() -> new IllegalArgumentException("استاد با این شناسه یافت نشد"));
            if (teacher.getRole() != Role.TEACHER) {
                throw new IllegalArgumentException("کاربر انتخاب‌شده نقش استاد را ندارد");
            }
        }

        Course course = Course.builder()
                .title(request.getTitle())
                .courseCode(request.getCourseCode())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .description(request.getDescription())
                .teacher(teacher)
                .build();

        return CourseDto.fromEntity(courseRepository.save(course), false);
    }

    @Transactional
    public CourseDto updateCourse(Long courseId, CourseRequest request) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره با این شناسه یافت نشد"));

        if (!course.getCourseCode().equals(request.getCourseCode()) &&
                courseRepository.existsByCourseCode(request.getCourseCode())) {
            throw new IllegalArgumentException("دوره دیگری با این شناسه یکتا ثبت شده است");
        }

        course.setTitle(request.getTitle());
        course.setCourseCode(request.getCourseCode());
        course.setStartDate(request.getStartDate());
        course.setEndDate(request.getEndDate());
        course.setDescription(request.getDescription());

        if (request.getTeacherId() != null) {
            User teacher = userRepository.findById(request.getTeacherId())
                    .orElseThrow(() -> new IllegalArgumentException("استاد با این شناسه یافت نشد"));
            if (teacher.getRole() != Role.TEACHER) {
                throw new IllegalArgumentException("کاربر انتخاب‌شده نقش استاد را ندارد");
            }
            course.setTeacher(teacher);
        } else {
            course.setTeacher(null);
        }

        return CourseDto.fromEntity(courseRepository.save(course), false);
    }

    @Transactional
    public void deleteCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره با این شناسه یافت نشد"));

        List<Exam> exams = examRepository.findByCourseId(courseId);
        for (Exam exam : exams) {
            examSubmissionRepository.deleteAll(
                    examSubmissionRepository.findByExamIdOrderBySubmittedAtDesc(exam.getId())
            );
            examQuestionRepository.deleteAll(
                    examQuestionRepository.findByExamIdOrderByQuestionOrderAscIdAsc(exam.getId())
            );
        }
        examRepository.deleteAll(exams);

        List<Question> bankQuestions = questionRepository.findByCourseIdOrderByCreatedAtDesc(courseId);
        questionRepository.deleteAll(bankQuestions);

        course.getStudents().clear();
        courseRepository.delete(course);
    }

    @Transactional
    public CourseDto assignTeacherToCourse(Long courseId, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره یافت نشد"));

        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("استاد یافت نشد"));

        if (teacher.getRole() != Role.TEACHER) {
            throw new IllegalArgumentException("این کاربر نقش استاد ندارد");
        }

        course.setTeacher(teacher);
        return CourseDto.fromEntity(courseRepository.save(course), false);
    }

    @Transactional
    public CourseDto addStudentToCourse(Long courseId, Long studentId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره یافت نشد"));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("دانشجو یافت نشد"));

        if (student.getRole() != Role.STUDENT) {
            throw new IllegalArgumentException("این کاربر نقش دانشجو ندارد");
        }

        course.getStudents().add(student);
        return CourseDto.fromEntity(courseRepository.save(course), true);
    }

    @Transactional
    public CourseDto removeStudentFromCourse(Long courseId, Long studentId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره یافت نشد"));

        course.getStudents().removeIf(s -> s.getId().equals(studentId));
        return CourseDto.fromEntity(courseRepository.save(course), true);
    }

    public List<ExamDto> getCourseExams(Long courseId) {
        if (!courseRepository.existsById(courseId)) {
            throw new IllegalArgumentException("دوره یافت نشد");
        }
        return examRepository.findByCourseId(courseId).stream()
                .map(e -> ExamDto.builder()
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
                        .build())
                .collect(Collectors.toList());
    }
}
