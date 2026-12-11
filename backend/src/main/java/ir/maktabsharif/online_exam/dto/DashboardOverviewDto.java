package ir.maktabsharif.online_exam.dto;

import java.util.List;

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

    public static class DashboardExamItem {
        private Long id;
        private String title;
        private String courseTitle;
        private Long courseId;
        private Integer durationMinutes;
        private long questionCount;
        private String attemptStatus;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getCourseTitle() {
            return courseTitle;
        }

        public void setCourseTitle(String courseTitle) {
            this.courseTitle = courseTitle;
        }

        public Long getCourseId() {
            return courseId;
        }

        public void setCourseId(Long courseId) {
            this.courseId = courseId;
        }

        public Integer getDurationMinutes() {
            return durationMinutes;
        }

        public void setDurationMinutes(Integer durationMinutes) {
            this.durationMinutes = durationMinutes;
        }

        public long getQuestionCount() {
            return questionCount;
        }

        public void setQuestionCount(long questionCount) {
            this.questionCount = questionCount;
        }

        public String getAttemptStatus() {
            return attemptStatus;
        }

        public void setAttemptStatus(String attemptStatus) {
            this.attemptStatus = attemptStatus;
        }
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public long getTotalCourses() {
        return totalCourses;
    }

    public void setTotalCourses(long totalCourses) {
        this.totalCourses = totalCourses;
    }

    public long getTotalExams() {
        return totalExams;
    }

    public void setTotalExams(long totalExams) {
        this.totalExams = totalExams;
    }

    public long getTotalQuestions() {
        return totalQuestions;
    }

    public void setTotalQuestions(long totalQuestions) {
        this.totalQuestions = totalQuestions;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getPendingUsers() {
        return pendingUsers;
    }

    public void setPendingUsers(long pendingUsers) {
        this.pendingUsers = pendingUsers;
    }

    public long getTotalSubmissions() {
        return totalSubmissions;
    }

    public void setTotalSubmissions(long totalSubmissions) {
        this.totalSubmissions = totalSubmissions;
    }

    public long getGradedSubmissions() {
        return gradedSubmissions;
    }

    public void setGradedSubmissions(long gradedSubmissions) {
        this.gradedSubmissions = gradedSubmissions;
    }

    public List<DashboardExamItem> getRecentExams() {
        return recentExams;
    }

    public void setRecentExams(List<DashboardExamItem> recentExams) {
        this.recentExams = recentExams;
    }

    public List<String> getChartCategories() {
        return chartCategories;
    }

    public void setChartCategories(List<String> chartCategories) {
        this.chartCategories = chartCategories;
    }

    public List<Long> getChartParticipants() {
        return chartParticipants;
    }

    public void setChartParticipants(List<Long> chartParticipants) {
        this.chartParticipants = chartParticipants;
    }

    public List<Long> getChartGraded() {
        return chartGraded;
    }

    public void setChartGraded(List<Long> chartGraded) {
        this.chartGraded = chartGraded;
    }
}
