package ir.maktabsharif.online_exam.controller;

import ir.maktabsharif.online_exam.dto.CourseDto;
import ir.maktabsharif.online_exam.dto.ExamDto;
import ir.maktabsharif.online_exam.dto.ExamRequest;
import ir.maktabsharif.online_exam.dto.PageResponse;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.service.TeacherService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/teacher")
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
public class TeacherController {

    private final TeacherService teacherService;

    public TeacherController(TeacherService teacherService) {
        this.teacherService = teacherService;
    }

    @GetMapping("/courses")
    public ResponseEntity<PageResponse<CourseDto>> getMyCourses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(teacherService.getTeacherCourses(user.getId(), page, size));
    }

    @GetMapping("/courses/{courseId}")
    public ResponseEntity<CourseDto> getCourseDetail(@PathVariable Long courseId,
                                                    @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(teacherService.getTeacherCourseById(courseId, user.getId()));
    }

    @GetMapping("/courses/{courseId}/exams")
    public ResponseEntity<PageResponse<ExamDto>> getCourseExams(
            @PathVariable Long courseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(teacherService.getCourseExams(courseId, user.getId(), page, size));
    }

    @GetMapping("/exams/{examId}")
    public ResponseEntity<ExamDto> getExamDetail(@PathVariable Long examId,
                                                 @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(teacherService.getExamById(examId, user.getId()));
    }

    @PostMapping("/courses/{courseId}/exams")
    public ResponseEntity<ExamDto> createExam(@PathVariable Long courseId,
                                             @AuthenticationPrincipal User user,
                                             @Valid @RequestBody ExamRequest request) {
        ExamDto created = teacherService.createExam(courseId, user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/exams/{examId}")
    public ResponseEntity<ExamDto> updateExam(@PathVariable Long examId,
                                             @AuthenticationPrincipal User user,
                                             @Valid @RequestBody ExamRequest request) {
        ExamDto updated = teacherService.updateExam(examId, user.getId(), request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/exams/{examId}")
    public ResponseEntity<Map<String, String>> deleteExam(@PathVariable Long examId,
                                                          @AuthenticationPrincipal User user) {
        teacherService.deleteExam(examId, user.getId());
        return ResponseEntity.ok(Map.of("message", "آزمون با موفقیت حذف شد"));
    }
}
