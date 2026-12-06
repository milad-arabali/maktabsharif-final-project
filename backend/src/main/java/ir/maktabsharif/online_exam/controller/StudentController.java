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

    /**
     * لیست دوره‌های دانشجو
     */
    @GetMapping("/courses")
    public ResponseEntity<List<CourseDto>> getMyCourses(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.getMyCourses(user.getId()));
    }

    /**
     * لیست آزمون‌های یک دوره برای دانشجو
     */
    @GetMapping("/courses/{courseId}/exams")
    public ResponseEntity<List<StudentExamSummaryDto>> getCourseExams(
            @PathVariable Long courseId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.getCourseExams(courseId, user.getId()));
    }

    /**
     * شروع یا ادامه آزمون
     */
    @PostMapping("/exams/{examId}/start")
    public ResponseEntity<ExamSessionDto> startOrResumeExam(
            @PathVariable Long examId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.startOrResumeExam(examId, user.getId()));
    }

    /**
     * ذخیره موقت پاسخ یک سوال در حین آزمون
     */
    @PostMapping("/exams/{examId}/answers")
    public ResponseEntity<Map<String, String>> saveAnswer(
            @PathVariable Long examId,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody SaveAnswerRequest request) {
        studentService.saveAnswer(examId, user.getId(), request);
        return ResponseEntity.ok(Map.of("message", "پاسخ ذخیره شد"));
    }

    /**
     * ثبت نهایی و پایان آزمون
     */
    @PostMapping("/exams/{examId}/submit")
    public ResponseEntity<StudentExamSummaryDto> submitExam(
            @PathVariable Long examId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.submitExam(examId, user.getId()));
    }
}
