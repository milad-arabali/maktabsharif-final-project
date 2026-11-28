package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.Course;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

public class CourseDto {
    private Long id;
    private String title;
    private String courseCode;
    private LocalDate startDate;
    private LocalDate endDate;
    private String description;
    private UserDto teacher;
    private int studentCount;
    private List<UserDto> students;

    public CourseDto() {
    }

    public CourseDto(Long id, String title, String courseCode, LocalDate startDate, LocalDate endDate, String description, UserDto teacher, int studentCount, List<UserDto> students) {
        this.id = id;
        this.title = title;
        this.courseCode = courseCode;
        this.startDate = startDate;
        this.endDate = endDate;
        this.description = description;
        this.teacher = teacher;
        this.studentCount = studentCount;
        this.students = students;
    }

    public static CourseDto fromEntity(Course course, boolean includeStudents) {
        CourseDto dto = new CourseDto();
        dto.setId(course.getId());
        dto.setTitle(course.getTitle());
        dto.setCourseCode(course.getCourseCode());
        dto.setStartDate(course.getStartDate());
        dto.setEndDate(course.getEndDate());
        dto.setDescription(course.getDescription());
        if (course.getTeacher() != null) {
            dto.setTeacher(UserDto.fromEntity(course.getTeacher()));
        }
        if (course.getStudents() != null) {
            dto.setStudentCount(course.getStudents().size());
            if (includeStudents) {
                dto.setStudents(course.getStudents().stream().map(UserDto::fromEntity).collect(Collectors.toList()));
            }
        }
        return dto;
    }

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

    public UserDto getTeacher() {
        return teacher;
    }

    public void setTeacher(UserDto teacher) {
        this.teacher = teacher;
    }

    public int getStudentCount() {
        return studentCount;
    }

    public void setStudentCount(int studentCount) {
        this.studentCount = studentCount;
    }

    public List<UserDto> getStudents() {
        return students;
    }

    public void setStudents(List<UserDto> students) {
        this.students = students;
    }
}
