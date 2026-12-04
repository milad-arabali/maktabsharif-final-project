package ir.maktabsharif.online_exam.service;

import ir.maktabsharif.online_exam.dto.*;
import ir.maktabsharif.online_exam.entity.*;
import ir.maktabsharif.online_exam.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamRepository examRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public QuestionService(QuestionRepository questionRepository,
                           ExamQuestionRepository examQuestionRepository,
                           ExamRepository examRepository,
                           CourseRepository courseRepository,
                           UserRepository userRepository) {
        this.questionRepository = questionRepository;
        this.examQuestionRepository = examQuestionRepository;
        this.examRepository = examRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    /**
     * مشاهده بانک سوالات یک دوره (با قابلیت فیلتر نوع سوال و جستجو روی عنوان/صورت سوال)
     */
    @Transactional(readOnly = true)
    public List<QuestionDto> getCourseQuestionBank(Long courseId, Long teacherId, QuestionType type, String search) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره مورد نظر یافت نشد"));
        validateTeacherCourseAccess(course, teacherId);

        String normalizedSearch = (search != null && !search.trim().isEmpty()) ? search.trim() : null;
        return questionRepository.searchCourseQuestionBank(courseId, type, normalizedSearch)
                .stream()
                .map(QuestionDto::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * ایجاد سوال جدید مستقیماً در بانک سوالات دوره
     */
    @Transactional
    public QuestionDto createQuestionInBank(Long courseId, Long teacherId, QuestionRequest request) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره مورد نظر یافت نشد"));
        User teacher = validateTeacherCourseAccess(course, teacherId);

        Question question = buildQuestionEntity(course, teacher, request);
        Question saved = questionRepository.save(question);
        return QuestionDto.fromEntity(saved);
    }

    /**
     * ویرایش سوال در بانک سوالات (تغییرات در تمام آزمون‌های متصل به این سوال نیز دیده می‌شود)
     */
    @Transactional
    public QuestionDto updateQuestion(Long questionId, Long teacherId, QuestionRequest request) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new IllegalArgumentException("سوال مورد نظر یافت نشد"));
        validateTeacherQuestionAccess(question, teacherId);

        if (question.getType() != request.getType()) {
            throw new IllegalArgumentException("تغییر نوع سوال پس از ایجاد امکان‌پذیر نیست");
        }

        question.setTitle(request.getTitle().trim());
        question.setContent(request.getContent().trim());

        if (question instanceof MultipleChoiceQuestion mcq) {
            validateMultipleChoiceOptions(request.getOptions());
            mcq.getOptions().clear();
            int order = 0;
            for (QuestionOptionDto optDto : request.getOptions()) {
                QuestionOption opt = new QuestionOption(
                        optDto.getText().trim(),
                        optDto.isCorrect(),
                        optDto.getOptionOrder() != null ? optDto.getOptionOrder() : order,
                        mcq
                );
                mcq.addOption(opt);
                order++;
            }
        } else if (question instanceof DescriptiveQuestion dq) {
            dq.setSampleAnswer(request.getSampleAnswer() != null ? request.getSampleAnswer().trim() : null);
        }

        Question updated = questionRepository.save(question);
        return QuestionDto.fromEntity(updated);
    }

    /**
     * حذف کامل سوال از بانک سوالات (در صورتی که در هیچ آزمونی استفاده نشده باشد)
     */
    @Transactional
    public void deleteQuestionFromBank(Long questionId, Long teacherId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new IllegalArgumentException("سوال مورد نظر یافت نشد"));
        validateTeacherQuestionAccess(question, teacherId);

        if (examQuestionRepository.existsByQuestionId(questionId)) {
            throw new IllegalArgumentException("این سوال در یک یا چند آزمون استفاده شده است. ابتدا آن را از آزمون‌ها حذف کنید.");
        }

        questionRepository.delete(question);
    }

    /**
     * مشاهده لیست سوالات یک آزمون به همراه مجموع کل نمرات پیش‌فرض آزمون
     */
    @Transactional(readOnly = true)
    public ExamQuestionsSummaryDto getExamQuestions(Long examId, Long teacherId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));
        validateTeacherExamAccess(exam, teacherId);

        List<ExamQuestionDto> questionDtos = examQuestionRepository.findByExamIdOrderByQuestionOrderAscIdAsc(examId)
                .stream()
                .map(ExamQuestionDto::fromEntity)
                .collect(Collectors.toList());

        double totalScore = questionDtos.stream()
                .mapToDouble(eq -> eq.getDefaultScore() != null ? eq.getDefaultScore() : 0.0)
                .sum();

        return new ExamQuestionsSummaryDto(
                exam.getId(),
                exam.getTitle(),
                exam.getCourse().getId(),
                totalScore,
                questionDtos.size(),
                questionDtos
        );
    }

    /**
     * ایجاد سوال جدید در آزمون (به صورت خودکار به بانک سوالات دوره هم اضافه می‌شود)
     */
    @Transactional
    public ExamQuestionDto createAndAddQuestionToExam(Long examId, Long teacherId, QuestionRequest request) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));
        User teacher = validateTeacherExamAccess(exam, teacherId);

        Question question = buildQuestionEntity(exam.getCourse(), teacher, request);
        Question savedQuestion = questionRepository.save(question);

        double score = request.getDefaultScore() != null ? request.getDefaultScore() : 1.0;
        int nextOrder = (int) examQuestionRepository.countByExamId(examId) + 1;

        ExamQuestion examQuestion = new ExamQuestion(exam, savedQuestion, score, nextOrder);
        ExamQuestion savedEq = examQuestionRepository.save(examQuestion);

        return ExamQuestionDto.fromEntity(savedEq);
    }

    /**
     * افزودن سوال موجود از بانک سوالات دوره به آزمون با نمره پیش‌فرض مشخص
     */
    @Transactional
    public ExamQuestionDto addQuestionFromBankToExam(Long examId, Long teacherId, AddBankQuestionRequest request) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));
        validateTeacherExamAccess(exam, teacherId);

        Question question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new IllegalArgumentException("سوال مورد نظر در بانک سوالات یافت نشد"));

        if (!Objects.equals(question.getCourse().getId(), exam.getCourse().getId())) {
            throw new IllegalArgumentException("این سوال متعلق به بانک سوالات این دوره نیست");
        }

        if (examQuestionRepository.existsByExamIdAndQuestionId(examId, question.getId())) {
            throw new IllegalArgumentException("این سوال قبلاً به این آزمون اضافه شده است");
        }

        double score = request.getDefaultScore() != null ? request.getDefaultScore() : 1.0;
        int nextOrder = (int) examQuestionRepository.countByExamId(examId) + 1;

        ExamQuestion examQuestion = new ExamQuestion(exam, question, score, nextOrder);
        ExamQuestion savedEq = examQuestionRepository.save(examQuestion);

        return ExamQuestionDto.fromEntity(savedEq);
    }

    /**
     * ویرایش نمره پیش‌فرض یک سوال در آزمون (فقط مربوط به همین آزمون است)
     */
    @Transactional
    public ExamQuestionDto updateExamQuestionScore(Long examId, Long examQuestionId, Long teacherId, UpdateScoreRequest request) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));
        validateTeacherExamAccess(exam, teacherId);

        ExamQuestion eq = examQuestionRepository.findById(examQuestionId)
                .orElseThrow(() -> new IllegalArgumentException("سوال آزمون مورد نظر یافت نشد"));

        if (!Objects.equals(eq.getExam().getId(), examId)) {
            throw new IllegalArgumentException("این سوال متعلق به آزمون مشخص شده نیست");
        }

        eq.setDefaultScore(request.getDefaultScore());
        ExamQuestion updated = examQuestionRepository.save(eq);
        return ExamQuestionDto.fromEntity(updated);
    }

    /**
     * حذف سوال از آزمون (سوال همچنان در بانک سوالات دوره باقی می‌ماند)
     */
    @Transactional
    public void removeQuestionFromExam(Long examId, Long examQuestionId, Long teacherId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));
        validateTeacherExamAccess(exam, teacherId);

        ExamQuestion eq = examQuestionRepository.findById(examQuestionId)
                .orElseThrow(() -> new IllegalArgumentException("سوال آزمون مورد نظر یافت نشد"));

        if (!Objects.equals(eq.getExam().getId(), examId)) {
            throw new IllegalArgumentException("این سوال متعلق به آزمون مشخص شده نیست");
        }

        examQuestionRepository.delete(eq);
    }

    // --- Helper Methods ---

    private Question buildQuestionEntity(Course course, User teacher, QuestionRequest request) {
        Question question;
        if (request.getType() == QuestionType.MULTIPLE_CHOICE) {
            validateMultipleChoiceOptions(request.getOptions());
            MultipleChoiceQuestion mcq = new MultipleChoiceQuestion();
            int order = 0;
            for (QuestionOptionDto optDto : request.getOptions()) {
                QuestionOption opt = new QuestionOption(
                        optDto.getText().trim(),
                        optDto.isCorrect(),
                        optDto.getOptionOrder() != null ? optDto.getOptionOrder() : order,
                        mcq
                );
                mcq.addOption(opt);
                order++;
            }
            question = mcq;
        } else if (request.getType() == QuestionType.DESCRIPTIVE) {
            DescriptiveQuestion dq = new DescriptiveQuestion();
            dq.setSampleAnswer(request.getSampleAnswer() != null ? request.getSampleAnswer().trim() : null);
            question = dq;
        } else {
            throw new IllegalArgumentException("نوع سوال پشتیبانی نمی‌شود");
        }

        question.setTitle(request.getTitle().trim());
        question.setContent(request.getContent().trim());
        question.setCourse(course);
        question.setTeacher(teacher);
        return question;
    }

    private void validateMultipleChoiceOptions(List<QuestionOptionDto> options) {
        if (options == null || options.size() < 2) {
            throw new IllegalArgumentException("سوال چند گزینه‌ای باید حداقل ۲ گزینه داشته باشد");
        }
        long correctCount = options.stream().filter(QuestionOptionDto::isCorrect).count();
        if (correctCount == 0) {
            throw new IllegalArgumentException("حداقل یک گزینه باید به عنوان پاسخ صحیح مشخص شود");
        }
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

    private User validateTeacherExamAccess(Exam exam, Long teacherId) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر یافت نشد"));
        if (teacher.getRole() == Role.ADMIN) {
            return teacher;
        }
        if (exam.getTeacher() == null || !Objects.equals(exam.getTeacher().getId(), teacherId)) {
            throw new IllegalArgumentException("شما طراح این آزمون نیستید و دسترسی ندارید");
        }
        return teacher;
    }

    private void validateTeacherQuestionAccess(Question question, Long teacherId) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر یافت نشد"));
        if (teacher.getRole() == Role.ADMIN) {
            return;
        }
        if (question.getTeacher() == null || !Objects.equals(question.getTeacher().getId(), teacherId)) {
            throw new IllegalArgumentException("شما طراح این سوال نیستید و دسترسی ویرایش ندارید");
        }
    }
}
