package ir.maktabsharif.online_exam.service;

import ir.maktabsharif.online_exam.dto.DashboardOverviewDto;
import ir.maktabsharif.online_exam.entity.*;
import ir.maktabsharif.online_exam.enums.*;
import ir.maktabsharif.online_exam.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamSubmissionRepository submissionRepository;

    public DashboardService(UserRepository userRepository,
                            CourseRepository courseRepository,
                            ExamRepository examRepository,
                            QuestionRepository questionRepository,
                            ExamQuestionRepository examQuestionRepository,
                            ExamSubmissionRepository submissionRepository) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.examRepository = examRepository;
        this.questionRepository = questionRepository;
        this.examQuestionRepository = examQuestionRepository;
        this.submissionRepository = submissionRepository;
    }

    @Transactional(readOnly = true)
    public DashboardOverviewDto getOverview(User user) {
        DashboardOverviewDto dto = new DashboardOverviewDto();
        dto.setRole(user.getRole().name());

        List<Course> relevantCourses;
        List<Exam> relevantExams;

        if (user.getRole() == Role.ADMIN) {
            relevantCourses = courseRepository.findAll();
            relevantExams = examRepository.findAll();
            List<User> allUsers = userRepository.findAll();
            dto.setTotalUsers(allUsers.size());
            dto.setPendingUsers(allUsers.stream().filter(u -> u.getStatus() == UserStatus.PENDING).count());
            dto.setTotalQuestions(questionRepository.count());
        } else if (user.getRole() == Role.TEACHER) {
            relevantCourses = courseRepository.findByTeacherId(user.getId());
            relevantExams = examRepository.findByTeacherId(user.getId());
            long studentTotal = relevantCourses.stream()
                    .mapToLong(c -> c.getStudents() != null ? c.getStudents().size() : 0)
                    .sum();
            dto.setTotalUsers(studentTotal);
            dto.setPendingUsers(0);
            long questionTotal = relevantCourses.stream()
                    .mapToLong(c -> questionRepository.findByCourseIdOrderByCreatedAtDesc(c.getId()).size())
                    .sum();
            dto.setTotalQuestions(questionTotal);
        } else {
            relevantCourses = courseRepository.findCoursesByStudentId(user.getId());
            relevantExams = new ArrayList<>();
            for (Course c : relevantCourses) {
                relevantExams.addAll(examRepository.findByCourseId(c.getId()));
            }
            dto.setTotalUsers(0);
            dto.setPendingUsers(0);
            dto.setTotalQuestions(0);
        }

        dto.setTotalCourses(relevantCourses.size());
        dto.setTotalExams(relevantExams.size());

        List<ExamSubmission> allRelevantSubmissions = new ArrayList<>();
        List<String> categories = new ArrayList<>();
        List<Long> participantsSeries = new ArrayList<>();
        List<Long> gradedSeries = new ArrayList<>();

        if (user.getRole() == Role.STUDENT) {
            List<ExamSubmission> mySubs = submissionRepository.findByStudentId(user.getId());
            allRelevantSubmissions.addAll(mySubs);
            for (Exam ex : relevantExams) {
                if (categories.size() >= 8) break;
                categories.add(ex.getTitle());
                Optional<ExamSubmission> sub = mySubs.stream()
                        .filter(s -> Objects.equals(s.getExam().getId(), ex.getId()))
                        .findFirst();
                participantsSeries.add(sub.isPresent() ? 1L : 0L);
                gradedSeries.add(sub.isPresent() && sub.get().isGraded() ? 1L : 0L);
            }
        } else {
            for (Exam ex : relevantExams) {
                List<ExamSubmission> subs = submissionRepository.findByExamIdOrderBySubmittedAtDesc(ex.getId());
                allRelevantSubmissions.addAll(subs);
                if (categories.size() < 8) {
                    categories.add(ex.getTitle());
                    participantsSeries.add((long) subs.size());
                    gradedSeries.add(subs.stream().filter(ExamSubmission::isGraded).count());
                }
            }
        }

        dto.setTotalSubmissions(allRelevantSubmissions.size());
        dto.setGradedSubmissions(allRelevantSubmissions.stream().filter(ExamSubmission::isGraded).count());
        dto.setChartCategories(categories);
        dto.setChartParticipants(participantsSeries);
        dto.setChartGraded(gradedSeries);

        List<Exam> sortedExams = relevantExams.stream()
                .sorted(Comparator.comparing(Exam::getId, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .collect(Collectors.toList());

        Map<Long, SubmissionStatus> studentAttemptMap = new HashMap<>();
        if (user.getRole() == Role.STUDENT) {
            for (ExamSubmission s : allRelevantSubmissions) {
                studentAttemptMap.put(s.getExam().getId(), s.getStatus());
            }
        }

        List<DashboardOverviewDto.DashboardExamItem> recentItems = new ArrayList<>();
        for (Exam ex : sortedExams) {
            DashboardOverviewDto.DashboardExamItem item = new DashboardOverviewDto.DashboardExamItem();
            item.setId(ex.getId());
            item.setTitle(ex.getTitle());
            item.setCourseId(ex.getCourse() != null ? ex.getCourse().getId() : null);
            item.setCourseTitle(ex.getCourse() != null ? ex.getCourse().getTitle() : "");
            item.setDurationMinutes(ex.getDurationMinutes());
            item.setQuestionCount(examQuestionRepository.countByExamId(ex.getId()));
            if (user.getRole() == Role.STUDENT) {
                SubmissionStatus st = studentAttemptMap.get(ex.getId());
                item.setAttemptStatus(st != null ? st.name() : "NOT_STARTED");
            }
            recentItems.add(item);
        }

        dto.setRecentExams(recentItems);
        return dto;
    }
}
