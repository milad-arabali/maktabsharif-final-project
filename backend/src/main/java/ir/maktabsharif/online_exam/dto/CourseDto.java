package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.Course;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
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

    public static CourseDto fromEntity(Course course, boolean includeStudents) {
        return CourseDto.builder()
                .id(course.getId())
                .title(course.getTitle())
                .courseCode(course.getCourseCode())
                .startDate(course.getStartDate())
                .endDate(course.getEndDate())
                .description(course.getDescription())
                .teacher(course.getTeacher() != null ? UserDto.fromEntity(course.getTeacher()) : null)
                .studentCount(course.getStudents() != null ? course.getStudents().size() : 0)
                .students(includeStudents && course.getStudents() != null
                        ? course.getStudents().stream().map(UserDto::fromEntity).collect(Collectors.toList())
                        : null)
                .build();
    }
}
