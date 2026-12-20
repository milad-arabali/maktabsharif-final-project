package ir.maktabsharif.online_exam.controller;

import ir.maktabsharif.online_exam.dto.ExamSubmissionSummaryDto;
import ir.maktabsharif.online_exam.dto.GradeSubmissionRequest;
import ir.maktabsharif.online_exam.dto.PageResponse;
import ir.maktabsharif.online_exam.dto.SubmissionDetailDto;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.service.GradingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/teacher")
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
public class GradingController {

    private final GradingService gradingService;

    public GradingController(GradingService gradingService) {
        this.gradingService = gradingService;
    }

    @GetMapping("/exams/{examId}/submissions")
    public ResponseEntity<PageResponse<ExamSubmissionSummaryDto>> getExamSubmissions(
            @PathVariable Long examId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(gradingService.getExamSubmissions(examId, user.getId(), page, size));
    }

    @GetMapping("/submissions/{submissionId}")
    public ResponseEntity<SubmissionDetailDto> getSubmissionDetail(
            @PathVariable Long submissionId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(gradingService.getSubmissionDetail(submissionId, user.getId()));
    }

    @PostMapping("/submissions/{submissionId}/grade")
    public ResponseEntity<SubmissionDetailDto> gradeSubmission(
            @PathVariable Long submissionId,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody GradeSubmissionRequest request) {
        return ResponseEntity.ok(gradingService.gradeSubmission(submissionId, user.getId(), request));
    }
}
