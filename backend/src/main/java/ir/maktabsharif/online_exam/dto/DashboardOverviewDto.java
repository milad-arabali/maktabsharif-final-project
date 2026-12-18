package ir.maktabsharif.online_exam.dto;

import lombok.Data;

import java.util.List;

@Data
public class DashboardOverviewDto {

    private String role;
    private long totalCourses;
    private long totalExams;
    private long totalQuestions;
    private long totalUsers;
    private long pendingUsers;
    private long totalSubmissions;
    private long gradedSubmissions;
    private List<DashboardExamItem> recentExams;
    private List<String> chartCategories;
    private List<Long> chartParticipants;
    private List<Long> chartGraded;

    @Data
    public static class DashboardExamItem {
        private Long id;
        private String title;
        private String courseTitle;
        private Long courseId;
        private Integer durationMinutes;
        private long questionCount;
        private String attemptStatus;
    }
}
