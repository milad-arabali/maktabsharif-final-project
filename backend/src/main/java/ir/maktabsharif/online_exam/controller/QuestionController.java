package ir.maktabsharif.online_exam.controller;

import ir.maktabsharif.online_exam.dto.*;
import ir.maktabsharif.online_exam.entity.QuestionType;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.service.QuestionService;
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
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    /**
     * مشاهده بانک سوالات یک دوره
     */
    @GetMapping("/courses/{courseId}/question-bank")
    public ResponseEntity<List<QuestionDto>> getCourseQuestionBank(
            @PathVariable Long courseId,
            @RequestParam(required = false) QuestionType type,
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(questionService.getCourseQuestionBank(courseId, user.getId(), type, search));
    }

    /**
     * ایجاد سوال جدید مستقیماً در بانک سوالات دوره
     */
    @PostMapping("/courses/{courseId}/question-bank")
    public ResponseEntity<QuestionDto> createQuestionInBank(
            @PathVariable Long courseId,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody QuestionRequest request) {
        QuestionDto created = questionService.createQuestionInBank(courseId, user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * ویرایش سوال موجود
     */
    @PutMapping("/questions/{questionId}")
    public ResponseEntity<QuestionDto> updateQuestion(
            @PathVariable Long questionId,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody QuestionRequest request) {
        return ResponseEntity.ok(questionService.updateQuestion(questionId, user.getId(), request));
    }

    /**
     * حذف سوال از بانک سوالات دوره
     */
    @DeleteMapping("/questions/{questionId}")
    public ResponseEntity<Map<String, String>> deleteQuestion(
            @PathVariable Long questionId,
            @AuthenticationPrincipal User user) {
        questionService.deleteQuestionFromBank(questionId, user.getId());
        return ResponseEntity.ok(Map.of("message", "سوال با موفقیت از بانک سوالات حذف شد"));
    }

    /**
     * مشاهده لیست سوالات یک آزمون و مجموع نمرات آن
     */
    @GetMapping("/exams/{examId}/questions")
    public ResponseEntity<ExamQuestionsSummaryDto> getExamQuestions(
            @PathVariable Long examId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(questionService.getExamQuestions(examId, user.getId()));
    }

    /**
     * افزودن سوال جدید به آزمون (و ثبت خودکار در بانک سوالات دوره)
     */
    @PostMapping("/exams/{examId}/questions/new")
    public ResponseEntity<ExamQuestionDto> createAndAddQuestionToExam(
            @PathVariable Long examId,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody QuestionRequest request) {
        ExamQuestionDto created = questionService.createAndAddQuestionToExam(examId, user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * افزودن سوال از بانک سوالات دوره به آزمون
     */
    @PostMapping("/exams/{examId}/questions/from-bank")
    public ResponseEntity<ExamQuestionDto> addQuestionFromBank(
            @PathVariable Long examId,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody AddBankQuestionRequest request) {
        ExamQuestionDto added = questionService.addQuestionFromBankToExam(examId, user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(added);
    }

    /**
     * ویرایش نمره پیش‌فرض یک سوال در آزمون
     */
    @PatchMapping("/exams/{examId}/questions/{examQuestionId}/score")
    public ResponseEntity<ExamQuestionDto> updateExamQuestionScore(
            @PathVariable Long examId,
            @PathVariable Long examQuestionId,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody UpdateScoreRequest request) {
        return ResponseEntity.ok(questionService.updateExamQuestionScore(examId, examQuestionId, user.getId(), request));
    }

    /**
     * حذف سوال از آزمون (سوال در بانک باقی می‌ماند)
     */
    @DeleteMapping("/exams/{examId}/questions/{examQuestionId}")
    public ResponseEntity<Map<String, String>> removeQuestionFromExam(
            @PathVariable Long examId,
            @PathVariable Long examQuestionId,
            @AuthenticationPrincipal User user) {
        questionService.removeQuestionFromExam(examId, examQuestionId, user.getId());
        return ResponseEntity.ok(Map.of("message", "سوال از آزمون حذف شد"));
    }
}
