package ir.maktabsharif.online_exam.controller;

import ir.maktabsharif.online_exam.dto.CourseDto;
import ir.maktabsharif.online_exam.dto.CourseRequest;
import ir.maktabsharif.online_exam.dto.UpdateUserRequest;
import ir.maktabsharif.online_exam.dto.UserDto;
import ir.maktabsharif.online_exam.entity.Role;
import ir.maktabsharif.online_exam.entity.UserStatus;
import ir.maktabsharif.online_exam.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // -------------------------------------------------------------
    // ۱. مدیریت کاربران (اساتید / دانشجویان)
    // -------------------------------------------------------------

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getUsers(
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) UserStatus status,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(adminService.getAllUsers(role, status, search));
    }

    @PatchMapping("/users/{id}/approve")
    public ResponseEntity<UserDto> approveUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.approveUser(id));
    }

    @PatchMapping("/users/{id}/reject")
    public ResponseEntity<UserDto> rejectUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.rejectUser(id));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<UserDto> updateUser(@PathVariable Long id, @RequestBody UpdateUserRequest request) {
        return ResponseEntity.ok(adminService.updateUser(id, request));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "کاربر با موفقیت حذف شد"));
    }

    // -------------------------------------------------------------
    // ۲. مدیریت دوره‌ها (Courses)
    // -------------------------------------------------------------

    @GetMapping("/courses")
    public ResponseEntity<List<CourseDto>> getCourses() {
        return ResponseEntity.ok(adminService.getAllCourses());
    }

    @GetMapping("/courses/{id}")
    public ResponseEntity<CourseDto> getCourse(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getCourseById(id));
    }

    @PostMapping("/courses")
    public ResponseEntity<CourseDto> createCourse(@Valid @RequestBody CourseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createCourse(request));
    }

    @PutMapping("/courses/{id}")
    public ResponseEntity<CourseDto> updateCourse(@PathVariable Long id, @Valid @RequestBody CourseRequest request) {
        return ResponseEntity.ok(adminService.updateCourse(id, request));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<Map<String, String>> deleteCourse(@PathVariable Long id) {
        adminService.deleteCourse(id);
        return ResponseEntity.ok(Map.of("message", "دوره با موفقیت حذف شد"));
    }

    // انتصاب استاد به دوره
    @PostMapping("/courses/{courseId}/teacher/{teacherId}")
    public ResponseEntity<CourseDto> assignTeacher(
            @PathVariable Long courseId,
            @PathVariable Long teacherId) {
        return ResponseEntity.ok(adminService.assignTeacherToCourse(courseId, teacherId));
    }

    // افزودن دانشجو به دوره
    @PostMapping("/courses/{courseId}/students/{studentId}")
    public ResponseEntity<CourseDto> addStudent(
            @PathVariable Long courseId,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(adminService.addStudentToCourse(courseId, studentId));
    }

    // حذف دانشجو از دوره
    @DeleteMapping("/courses/{courseId}/students/{studentId}")
    public ResponseEntity<CourseDto> removeStudent(
            @PathVariable Long courseId,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(adminService.removeStudentFromCourse(courseId, studentId));
    }
}
