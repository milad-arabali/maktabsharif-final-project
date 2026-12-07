package ir.maktabsharif.online_exam.service;

import ir.maktabsharif.online_exam.dto.*;
import ir.maktabsharif.online_exam.entity.*;
import ir.maktabsharif.online_exam.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GradingService {

    private final ExamRepository examRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamSubmissionRepository submissionRepository;
    private final StudentAnswerRepository answerRepository;
    private final UserRepository userRepository;

    public GradingService(ExamRepository examRepository,
                          ExamQuestionRepository examQuestionRepository,
                          ExamSubmissionRepository submissionRepository,
                          StudentAnswerRepository answerRepository,
                          UserRepository userRepository) {
        this.examRepository = examRepository;
        this.examQuestionRepository = examQuestionRepository;
        this.submissionRepository = submissionRepository;
        this.answerRepository = answerRepository;
        this.userRepository = userRepository;
    }

    /**
     * مشاهده لیست شرکت‌کنندگان و وضعیت آزمون هر دانشجو توسط استاد
     */
    @Transactional
    public List<ExamSubmissionSummaryDto> getExamSubmissions(Long examId, Long teacherId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("آزمون مورد نظر یافت نشد"));
        validateTeacherExamAccess(exam, teacherId);

        List<ExamQuestion> examQuestions = examQuestionRepository.findByExamIdOrderByQuestionOrderAscIdAsc(examId);
        double maxScore = examQuestions.stream()
                .mapToDouble(eq -> eq.getDefaultScore() != null ? eq.getDefaultScore() : 0.0)
                .sum();

        List<ExamSubmission> submissions = submissionRepository.findByExamIdOrderBySubmittedAtDesc(examId);
        List<ExamSubmissionSummaryDto> result = new ArrayList<>();

        LocalDateTime now = LocalDateTime.now();
        for (ExamSubmission sub : submissions) {
            if (sub.getStatus() == SubmissionStatus.IN_PROGRESS && now.isAfter(sub.getExpiresAt())) {
                finalizeExpiredSubmission(sub, examQuestions);
            }

            ExamSubmissionSummaryDto dto = new ExamSubmissionSummaryDto();
            dto.setSubmissionId(sub.getId());
            dto.setExamId(examId);
            dto.setStudentId(sub.getStudent().getId());
            dto.setStudentName(sub.getStudent().getFirstName() + " " + sub.getStudent().getLastName());
            dto.setStudentUsername(sub.getStudent().getUsername());
            dto.setStudentNationalCode(sub.getStudent().getNationalCode());
            dto.setStatus(sub.getStatus());
            dto.setStartedAt(sub.getStartedAt());
            dto.setSubmittedAt(sub.getSubmittedAt());
            dto.setTotalScore(sub.getTotalScore());
            dto.setMaxExamScore(maxScore);
            dto.setGraded(sub.isGraded());
            result.add(dto);
        }

        return result;
    }

    /**
     * مشاهده جزئیات پاسخ‌های یک دانشجو در آزمون جهت بررسی و نمره‌دهی تشریحی
     */
    @Transactional(readOnly = true)
    public SubmissionDetailDto getSubmissionDetail(Long submissionId, Long teacherId) {
        ExamSubmission sub = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("رکورد شرکت در آزمون یافت نشد"));
        validateTeacherExamAccess(sub.getExam(), teacherId);

        List<ExamQuestion> examQuestions = examQuestionRepository
                .findByExamIdOrderByQuestionOrderAscIdAsc(sub.getExam().getId());
        List<StudentAnswer> savedAnswers = answerRepository.findBySubmissionId(submissionId);

        Map<Long, StudentAnswer> answerMap = new HashMap<>();
        for (StudentAnswer sa : savedAnswers) {
            answerMap.put(sa.getExamQuestion().getId(), sa);
        }

        double maxScore = 0.0;
        List<StudentAnswerGradeDto> answerDtos = new ArrayList<>();

        for (ExamQuestion eq : examQuestions) {
            Question q = eq.getQuestion();
            double defaultScore = eq.getDefaultScore() != null ? eq.getDefaultScore() : 0.0;
            maxScore += defaultScore;

            StudentAnswer ans = answerMap.get(eq.getId());

            StudentAnswerGradeDto dto = new StudentAnswerGradeDto();
            dto.setAnswerId(ans != null ? ans.getId() : null);
            dto.setExamQuestionId(eq.getId());
            dto.setQuestionTitle(q.getTitle());
            dto.setQuestionContent(q.getContent());
            dto.setQuestionType(q.getType());
            dto.setDefaultScore(defaultScore);
            dto.setEarnedScore(ans != null ? ans.getEarnedScore() : 0.0);

            if (q instanceof MultipleChoiceQuestion mcq) {
                QuestionOption correctOpt = mcq.getOptions().stream()
                        .filter(QuestionOption::isCorrect)
                        .findFirst()
                        .orElse(null);
                dto.setCorrectOptionText(correctOpt != null ? correctOpt.getText() : null);

                if (ans != null && ans.getSelectedOptionId() != null) {
                    dto.setSelectedOptionId(ans.getSelectedOptionId());
                    QuestionOption selectedOpt = mcq.getOptions().stream()
                            .filter(o -> Objects.equals(o.getId(), ans.getSelectedOptionId()))
                            .findFirst()
                            .orElse(null);
                    dto.setSelectedOptionText(selectedOpt != null ? selectedOpt.getText() : null);
                    dto.setIsCorrectOption(selectedOpt != null && selectedOpt.isCorrect());
                } else {
                    dto.setIsCorrectOption(false);
                }
            } else if (q instanceof DescriptiveQuestion dq) {
                dto.setSampleAnswer(dq.getSampleAnswer());
                dto.setDescriptiveAnswer(ans != null ? ans.getDescriptiveAnswer() : null);
                // اگر پاسخ تشریحی داده شده ولی هنوز نمره ندارد، null برگردان تا در UI مشخص باشد نیاز به نمره‌دهی دارد
                if (ans != null) {
                    dto.setEarnedScore(ans.getEarnedScore());
                }
            }

            answerDtos.add(dto);
        }

        SubmissionDetailDto detail = new SubmissionDetailDto();
        detail.setSubmissionId(sub.getId());
        detail.setExamId(sub.getExam().getId());
        detail.setExamTitle(sub.getExam().getTitle());
        detail.setStudentId(sub.getStudent().getId());
        detail.setStudentName(sub.getStudent().getFirstName() + " " + sub.getStudent().getLastName());
        detail.setStudentNationalCode(sub.getStudent().getNationalCode());
        detail.setStatus(sub.getStatus());
        detail.setSubmittedAt(sub.getSubmittedAt());
        detail.setTotalScore(sub.getTotalScore());
        detail.setMaxExamScore(maxScore);
        detail.setGraded(sub.isGraded());
        detail.setAnswers(answerDtos);
        return detail;
    }

    /**
     * ثبت نمرات تشریحی (یا اصلاح نمره) توسط استاد با کنترل سقف نمره هر سوال
     */
    @Transactional
    public SubmissionDetailDto gradeSubmission(Long submissionId, Long teacherId, GradeSubmissionRequest request) {
        ExamSubmission sub = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("رکورد شرکت در آزمون یافت نشد"));
        validateTeacherExamAccess(sub.getExam(), teacherId);

        if (sub.getStatus() == SubmissionStatus.IN_PROGRESS) {
            throw new IllegalStateException("این دانشجو هنوز آزمون را به پایان نرسانده است");
        }

        List<ExamQuestion> examQuestions = examQuestionRepository
                .findByExamIdOrderByQuestionOrderAscIdAsc(sub.getExam().getId());
        Map<Long, ExamQuestion> eqMap = examQuestions.stream()
                .collect(Collectors.toMap(ExamQuestion::getId, eq -> eq));

        for (GradeSubmissionRequest.AnswerScoreItem item : request.getScores()) {
            ExamQuestion eq = eqMap.get(item.getExamQuestionId());
            if (eq == null) {
                throw new IllegalArgumentException("سوال مورد نظر متعلق به این آزمون نیست");
            }

            double maxQuestionScore = eq.getDefaultScore() != null ? eq.getDefaultScore() : 0.0;
            if (item.getScore() < 0 || item.getScore() > maxQuestionScore) {
                throw new IllegalArgumentException(
                        "نمره وارد شده برای سوال «" + eq.getQuestion().getTitle() + "» نباید از سقف نمره (" + maxQuestionScore + ") بیشتر یا منفی باشد"
                );
            }

            StudentAnswer answer = answerRepository
                    .findBySubmissionIdAndExamQuestionId(submissionId, eq.getId())
                    .orElseGet(() -> {
                        StudentAnswer sa = new StudentAnswer();
                        sa.setSubmission(sub);
                        sa.setExamQuestion(eq);
                        return sa;
                    });
            answer.setEarnedScore(item.getScore());
            answerRepository.save(answer);
        }

        // محاسبه مجدد نمره کل و وضعیت تکمیل تصحیح
        List<StudentAnswer> allAnswers = answerRepository.findBySubmissionId(submissionId);
        Map<Long, StudentAnswer> answerMap = allAnswers.stream()
                .collect(Collectors.toMap(sa -> sa.getExamQuestion().getId(), sa -> sa));

        double totalEarned = 0.0;
        boolean allGraded = true;

        for (ExamQuestion eq : examQuestions) {
            StudentAnswer sa = answerMap.get(eq.getId());
            if (sa != null && sa.getEarnedScore() != null) {
                totalEarned += sa.getEarnedScore();
            } else if (eq.getQuestion().getType() == QuestionType.DESCRIPTIVE) {
                boolean hasText = sa != null && sa.getDescriptiveAnswer() != null && !sa.getDescriptiveAnswer().trim().isEmpty();
                if (hasText) {
                    allGraded = false;
                }
            }
        }

        sub.setTotalScore(totalEarned);
        sub.setGraded(allGraded);
        submissionRepository.save(sub);

        return getSubmissionDetail(submissionId, teacherId);
    }

    // --- Helper Methods ---

    private void finalizeExpiredSubmission(ExamSubmission submission, List<ExamQuestion> examQuestions) {
        submission.setStatus(SubmissionStatus.TIMED_OUT);
        submission.setSubmittedAt(submission.getExpiresAt());

        List<StudentAnswer> savedAnswers = answerRepository.findBySubmissionId(submission.getId());
        Map<Long, StudentAnswer> answerMap = savedAnswers.stream()
                .collect(Collectors.toMap(sa -> sa.getExamQuestion().getId(), sa -> sa));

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

    private void validateTeacherExamAccess(Exam exam, Long teacherId) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("کاربر یافت نشد"));
        if (teacher.getRole() == Role.ADMIN) {
            return;
        }
        if (exam.getTeacher() == null || !Objects.equals(exam.getTeacher().getId(), teacherId)) {
            throw new IllegalArgumentException("شما طراح این آزمون نیستید و به نتایج آن دسترسی ندارید");
        }
    }
}
