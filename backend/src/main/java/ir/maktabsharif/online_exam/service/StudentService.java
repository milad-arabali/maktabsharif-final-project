package ir.maktabsharif.online_exam.service;

import ir.maktabsharif.online_exam.dto.*;
import ir.maktabsharif.online_exam.entity.*;
import ir.maktabsharif.online_exam.enums.*;
import ir.maktabsharif.online_exam.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private final CourseRepository courseRepository;
    private final ExamRepository examRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamSubmissionRepository submissionRepository;
    private final StudentAnswerRepository answerRepository;
    private final UserRepository userRepository;

    public StudentService(CourseRepository courseRepository,
                          ExamRepository examRepository,
                          ExamQuestionRepository examQuestionRepository,
                          ExamSubmissionRepository submissionRepository,
                          StudentAnswerRepository answerRepository,
                          UserRepository userRepository) {
        this.courseRepository = courseRepository;
        this.examRepository = examRepository;
        this.examQuestionRepository = examQuestionRepository;
        this.submissionRepository = submissionRepository;
        this.answerRepository = answerRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<CourseDto> getMyCourses(Long studentId, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<Course> coursePage = courseRepository.findCoursesByStudentId(
                studentId,
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"))
        );
        return PageResponse.fromPage(coursePage, c -> CourseDto.fromEntity(c, false));
    }

    @Transactional
    public PageResponse<StudentExamSummaryDto> getCourseExams(Long courseId, Long studentId, int page, int size) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("دوره مورد نظر یافت نشد"));

        validateStudentEnrollment(course, studentId);

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<Exam> examPage = examRepository.findByCourseId(
                courseId,
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"))
        );
        List<StudentExamSummaryDto> result = new ArrayList<>();

        for (Exam exam : examPage.getContent()) {
            List<ExamQuestion> eqs = examQuestionRepository.findByExamIdOrderByQuestionOrderAscIdAsc(exam.getId());
            double totalScore = eqs.stream()
                    .mapToDouble(eq -> eq.getDefaultScore() != null ? eq.getDefaultScore() : 0.0)
                    .sum();

            Optional<ExamSubmission> subOpt = submissionRepository.findByExamIdAndStudentId(exam.getId(), studentId);
            if (subOpt.isPresent()) {
                ExamSubmission sub = subOpt.get();

                if (sub.getStatus() == SubmissionStatus.IN_PROGRESS && LocalDateTime.now().isAfter(sub.getExpiresAt())) {
                    finalizeSubmission(sub, SubmissionStatus.TIMED_OUT);
                }
            }

            StudentExamSummaryDto dto = new StudentExamSummaryDto();
            dto.setId(exam.getId());
            dto.setTitle(exam.getTitle());
            dto.setDescription(exam.getDescription());
            dto.setDurationMinutes(exam.getDurationMinutes());
            dto.setCourseId(course.getId());
            dto.setCourseTitle(course.getTitle());
            dto.setQuestionCount(eqs.size());
            dto.setTotalScore(totalScore);

            if (subOpt.isPresent()) {
                ExamSubmission sub = subOpt.get();
                dto.setAttemptStatusFromEnum(sub.getStatus());
                dto.setEarnedScore(sub.getTotalScore());
                dto.setGraded(sub.isGraded());
            } else {
                dto.setAttemptStatus("NOT_STARTED");
                dto.setGraded(false);
            }

            result.add(dto);
        }

        return PageResponse.fromMappedPage(examPage, result);
    }

    @Transactional
    public ExamSessionDto startOrResumeExam(Long examId, Long studentId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));

        validateStudentEnrollment(exam.getCourse(), studentId);

        List<ExamQuestion> examQuestions = examQuestionRepository.findByExamIdOrderByQuestionOrderAscIdAsc(examId);
        if (examQuestions.isEmpty()) {
            throw new IllegalStateException("این آزمون هنوز سوالی ندارد و امکان شرکت در آن نیست");
        }

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر یافت نشد"));

        LocalDateTime now = LocalDateTime.now();
        Optional<ExamSubmission> existingOpt = submissionRepository.findByExamIdAndStudentId(examId, studentId);

        ExamSubmission submission;
        if (existingOpt.isPresent()) {
            submission = existingOpt.get();
            if (submission.getStatus() != SubmissionStatus.IN_PROGRESS) {
                throw new IllegalStateException("شما قبلاً در این آزمون شرکت کرده‌اید و دیگر مجاز به شرکت مجدد نیستید");
            }
            if (now.isAfter(submission.getExpiresAt())) {
                finalizeSubmission(submission, SubmissionStatus.TIMED_OUT);
                throw new IllegalStateException("زمان شرکت در این آزمون به پایان رسیده است و دیگر امکان ادامه وجود ندارد");
            }
        } else {
            submission = new ExamSubmission();
            submission.setExam(exam);
            submission.setStudent(student);
            submission.setStatus(SubmissionStatus.IN_PROGRESS);
            submission.setStartedAt(now);
            submission.setExpiresAt(now.plusMinutes(exam.getDurationMinutes()));
            submission = submissionRepository.save(submission);
        }

        return buildExamSessionDto(submission, examQuestions);
    }

    @Transactional
    public void saveAnswer(Long examId, Long studentId, SaveAnswerRequest request) {
        ExamSubmission submission = submissionRepository.findByExamIdAndStudentId(examId, studentId)
                .orElseThrow(() -> new IllegalStateException("جلسه آزمون فعالی برای شما یافت نشد"));

        if (submission.getStatus() != SubmissionStatus.IN_PROGRESS) {
            throw new IllegalStateException("این آزمون قبلاً ثبت شده و امکان تغییر پاسخ وجود ندارد");
        }

        if (LocalDateTime.now().isAfter(submission.getExpiresAt())) {
            finalizeSubmission(submission, SubmissionStatus.TIMED_OUT);
            throw new IllegalStateException("زمان آزمون به پایان رسیده است");
        }

        ExamQuestion eq = examQuestionRepository.findById(request.getExamQuestionId())
                .orElseThrow(() -> new IllegalArgumentException("سوال مورد نظر یافت نشد"));

        if (!Objects.equals(eq.getExam().getId(), examId)) {
            throw new IllegalArgumentException("این سوال متعلق به این آزمون نیست");
        }

        StudentAnswer answer = answerRepository
                .findBySubmissionIdAndExamQuestionId(submission.getId(), eq.getId())
                .orElseGet(() -> {
                    StudentAnswer a = new StudentAnswer();
                    a.setSubmission(submission);
                    a.setExamQuestion(eq);
                    return a;
                });

        if (eq.getQuestion().getType() == QuestionType.MULTIPLE_CHOICE) {
            answer.setSelectedOptionId(request.getSelectedOptionId());
            answer.setDescriptiveAnswer(null);
        } else {
            answer.setDescriptiveAnswer(request.getDescriptiveAnswer());
            answer.setSelectedOptionId(null);
        }

        answerRepository.save(answer);
    }

    @Transactional
    public StudentExamSummaryDto submitExam(Long examId, Long studentId) {
        ExamSubmission submission = submissionRepository.findByExamIdAndStudentId(examId, studentId)
                .orElseThrow(() -> new IllegalStateException("جلسه آزمون فعالی برای شما یافت نشد"));

        if (submission.getStatus() == SubmissionStatus.IN_PROGRESS) {
            SubmissionStatus finalStatus = LocalDateTime.now().isAfter(submission.getExpiresAt().plusSeconds(10))
                    ? SubmissionStatus.TIMED_OUT
                    : SubmissionStatus.SUBMITTED;
            finalizeSubmission(submission, finalStatus);
        }

        Exam exam = submission.getExam();
        List<ExamQuestion> eqs = examQuestionRepository.findByExamIdOrderByQuestionOrderAscIdAsc(exam.getId());
        double maxScore = eqs.stream()
                .mapToDouble(eq -> eq.getDefaultScore() != null ? eq.getDefaultScore() : 0.0)
                .sum();

        StudentExamSummaryDto dto = new StudentExamSummaryDto();
        dto.setId(exam.getId());
        dto.setTitle(exam.getTitle());
        dto.setDescription(exam.getDescription());
        dto.setDurationMinutes(exam.getDurationMinutes());
        dto.setCourseId(exam.getCourse().getId());
        dto.setCourseTitle(exam.getCourse().getTitle());
        dto.setQuestionCount(eqs.size());
        dto.setTotalScore(maxScore);
        dto.setAttemptStatusFromEnum(submission.getStatus());
        dto.setEarnedScore(submission.getTotalScore());
        dto.setGraded(submission.isGraded());
        return dto;
    }

    private void finalizeSubmission(ExamSubmission submission, SubmissionStatus finalStatus) {
        submission.setStatus(finalStatus);
        submission.setSubmittedAt(LocalDateTime.now());

        List<ExamQuestion> examQuestions = examQuestionRepository
                .findByExamIdOrderByQuestionOrderAscIdAsc(submission.getExam().getId());
        List<StudentAnswer> savedAnswers = answerRepository.findBySubmissionId(submission.getId());

        Map<Long, StudentAnswer> answerMap = new HashMap<>();
        for (StudentAnswer sa : savedAnswers) {
            answerMap.put(sa.getExamQuestion().getId(), sa);
        }

        boolean hasPendingDescriptive = false;
        double currentScore = 0.0;

        for (ExamQuestion eq : examQuestions) {
            StudentAnswer ans = answerMap.get(eq.getId());
            Question q = eq.getQuestion();

            if (q instanceof MultipleChoiceQuestion mcq) {
                double score = 0.0;
                if (ans != null && ans.getSelectedOptionId() != null) {
                    boolean correct = mcq.getOptions().stream()
                            .anyMatch(opt -> Objects.equals(opt.getId(), ans.getSelectedOptionId()) && opt.isCorrect());
                    if (correct) {
                        score = eq.getDefaultScore() != null ? eq.getDefaultScore() : 0.0;
                    }
                    ans.setEarnedScore(score);
                    answerRepository.save(ans);
                }
                currentScore += score;
            } else {

                boolean hasText = ans != null && ans.getDescriptiveAnswer() != null && !ans.getDescriptiveAnswer().trim().isEmpty();
                if (!hasText) {
                    if (ans != null) {
                        ans.setEarnedScore(0.0);
                        answerRepository.save(ans);
                    }
                } else {
                    hasPendingDescriptive = true;
                }
            }
        }

        submission.setTotalScore(currentScore);
        submission.setGraded(!hasPendingDescriptive);
        submissionRepository.save(submission);
    }

    private ExamSessionDto buildExamSessionDto(ExamSubmission submission, List<ExamQuestion> examQuestions) {
        Exam exam = submission.getExam();
        List<StudentAnswer> savedAnswers = answerRepository.findBySubmissionId(submission.getId());
        Map<Long, StudentAnswer> answerMap = new HashMap<>();
        for (StudentAnswer sa : savedAnswers) {
            answerMap.put(sa.getExamQuestion().getId(), sa);
        }

        long remaining = Math.max(0, Duration.between(LocalDateTime.now(), submission.getExpiresAt()).getSeconds());
        double totalScore = 0.0;
        List<StudentQuestionDto> questionDtos = new ArrayList<>();

        for (ExamQuestion eq : examQuestions) {
            Question q = eq.getQuestion();
            double qScore = eq.getDefaultScore() != null ? eq.getDefaultScore() : 0.0;
            totalScore += qScore;

            StudentQuestionDto qDto = new StudentQuestionDto();
            qDto.setExamQuestionId(eq.getId());
            qDto.setQuestionId(q.getId());
            qDto.setTitle(q.getTitle());
            qDto.setContent(q.getContent());
            qDto.setType(q.getType());
            qDto.setDefaultScore(qScore);
            qDto.setQuestionOrder(eq.getQuestionOrder());

            if (q instanceof MultipleChoiceQuestion mcq) {

                List<StudentQuestionDto.StudentOptionDto> opts = mcq.getOptions().stream()
                        .map(o -> new StudentQuestionDto.StudentOptionDto(o.getId(), o.getText(), o.getOptionOrder()))
                        .collect(Collectors.toList());
                qDto.setOptions(opts);
            }

            StudentAnswer existingAns = answerMap.get(eq.getId());
            if (existingAns != null) {
                qDto.setSelectedOptionId(existingAns.getSelectedOptionId());
                qDto.setDescriptiveAnswer(existingAns.getDescriptiveAnswer());
            }

            questionDtos.add(qDto);
        }

        ExamSessionDto dto = new ExamSessionDto();
        dto.setSubmissionId(submission.getId());
        dto.setExamId(exam.getId());
        dto.setExamTitle(exam.getTitle());
        dto.setCourseTitle(exam.getCourse().getTitle());
        dto.setDurationMinutes(exam.getDurationMinutes());
        dto.setStatus(submission.getStatus());
        dto.setStartedAt(submission.getStartedAt());
        dto.setExpiresAt(submission.getExpiresAt());
        dto.setRemainingSeconds(remaining);
        dto.setTotalScore(totalScore);
        dto.setQuestions(questionDtos);
        return dto;
    }

    private void validateStudentEnrollment(Course course, Long studentId) {
        User user = userRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر یافت نشد"));
        if (user.getRole() == Role.ADMIN) {
            return;
        }
        boolean enrolled = course.getStudents().stream()
                .anyMatch(s -> Objects.equals(s.getId(), studentId));
        if (!enrolled) {
            throw new IllegalArgumentException("شما در این دوره ثبت‌نام نشده‌اید و دسترسی ندارید");
        }
    }
}
