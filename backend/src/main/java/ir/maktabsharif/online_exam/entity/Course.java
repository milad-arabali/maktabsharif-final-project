package ir.maktabsharif.online_exam.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "courses")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, unique = true, length = 50)
    private String courseCode; // شناسه یکتای دوره مثلا CS-101

    @Column(nullable = false)
    private LocalDate startDate; // تاریخ شروع دوره

    @Column(nullable = false)
    private LocalDate endDate; // تاریخ پایان دوره

    @Column(length = 500)
    private String description;

    // طبق PDF: هر دوره فقط یک استاد خواهد داشت که یک استاد می‌تواند در چند دوره تدریس کند (ManyToOne)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "teacher_id")
    private User teacher;

    // طبق PDF: اضافه کردن دانشجوها به یک دوره خاص
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "course_students",
            joinColumns = @JoinColumn(name = "course_id"),
            inverseJoinColumns = @JoinColumn(name = "student_id")
    )
    private Set<User> students = new HashSet<>();

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public Course() {
    }

    public Course(Long id, String title, String courseCode, LocalDate startDate, LocalDate endDate, String description, User teacher, Set<User> students) {
        this.id = id;
        this.title = title;
        this.courseCode = courseCode;
        this.startDate = startDate;
        this.endDate = endDate;
        this.description = description;
        this.teacher = teacher;
        this.students = students != null ? students : new HashSet<>();
    }

    public static CourseBuilder builder() {
        return new CourseBuilder();
    }

    public static class CourseBuilder {
        private Long id;
        private String title;
        private String courseCode;
        private LocalDate startDate;
        private LocalDate endDate;
        private String description;
        private User teacher;
        private Set<User> students = new HashSet<>();

        public CourseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public CourseBuilder title(String title) {
            this.title = title;
            return this;
        }

        public CourseBuilder courseCode(String courseCode) {
            this.courseCode = courseCode;
            return this;
        }

        public CourseBuilder startDate(LocalDate startDate) {
            this.startDate = startDate;
            return this;
        }

        public CourseBuilder endDate(LocalDate endDate) {
            this.endDate = endDate;
            return this;
        }

        public CourseBuilder description(String description) {
            this.description = description;
            return this;
        }

        public CourseBuilder teacher(User teacher) {
            this.teacher = teacher;
            return this;
        }

        public CourseBuilder students(Set<User> students) {
            this.students = students;
            return this;
        }

        public Course build() {
            return new Course(id, title, courseCode, startDate, endDate, description, teacher, students);
        }
    }

    // Getters and Setters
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

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public User getTeacher() {
        return teacher;
    }

    public void setTeacher(User teacher) {
        this.teacher = teacher;
    }

    public Set<User> getStudents() {
        return students;
    }

    public void setStudents(Set<User> students) {
        this.students = students;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
