package ir.maktabsharif.online_exam.controller;

import ir.maktabsharif.online_exam.dto.*;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/student")
@PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/courses")
    public ResponseEntity<PageResponse<CourseDto>> getMyCourses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.getMyCourses(user.getId(), page, size));
    }

    @GetMapping("/courses/{courseId}/exams")
    public ResponseEntity<PageResponse<StudentExamSummaryDto>> getCourseExams(
            @PathVariable Long courseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.getCourseExams(courseId, user.getId(), page, size));
    }

    @PostMapping("/exams/{examId}/start")
    public ResponseEntity<ExamSessionDto> startOrResumeExam(
            @PathVariable Long examId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.startOrResumeExam(examId, user.getId()));
    }

    @PostMapping("/exams/{examId}/answers")
    public ResponseEntity<Map<String, String>> saveAnswer(
            @PathVariable Long examId,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody SaveAnswerRequest request) {
        studentService.saveAnswer(examId, user.getId(), request);
        return ResponseEntity.ok(Map.of("message", "پاسخ ذخیره شد"));
    }

    @PostMapping("/exams/{examId}/submit")
    public ResponseEntity<StudentExamSummaryDto> submitExam(
            @PathVariable Long examId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.submitExam(examId, user.getId()));
    }
}
