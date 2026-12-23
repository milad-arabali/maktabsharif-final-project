package ir.maktabsharif.online_exam.controller;

import ir.maktabsharif.online_exam.dto.AuthResponse;
import ir.maktabsharif.online_exam.dto.ChangePasswordRequest;
import ir.maktabsharif.online_exam.dto.LoginRequest;
import ir.maktabsharif.online_exam.dto.RegisterRequest;
import ir.maktabsharif.online_exam.dto.UpdateProfileRequest;
import ir.maktabsharif.online_exam.dto.UserDto;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.service.AuthService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        UserDto createdUser = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                new AuthResponse("ثبت نام با موفقیت انجام شد و در انتظار تایید مدیر قرار گرفت", createdUser)
        );
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request,
                                             HttpServletResponse response) {
        UserDto user = authService.login(request, response);
        return ResponseEntity.ok(
                new AuthResponse("ورود با موفقیت انجام شد", user)
        );
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> me(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(authService.getCurrentUser(user));
    }

    @PutMapping("/me")
    public ResponseEntity<UserDto> updateProfile(@AuthenticationPrincipal User user,
                                                 @Valid @RequestBody UpdateProfileRequest request) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(authService.updateProfile(user, request));
    }

    @PostMapping("/me/avatar")
    public ResponseEntity<UserDto> uploadAvatar(@AuthenticationPrincipal User user,
                                                @RequestParam("file") MultipartFile file) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(authService.updateAvatar(user, file));
    }

    @PostMapping("/logout")
    public ResponseEntity<AuthResponse> logout(HttpServletResponse response) {
        authService.logout(response);
        return ResponseEntity.ok(
                new AuthResponse("با موفقیت خارج شدید", null)
        );
    }

    @PostMapping("/change-password")
    public ResponseEntity<AuthResponse> changePassword(@AuthenticationPrincipal User user,
                                                       @Valid @RequestBody ChangePasswordRequest request) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        authService.changePassword(user, request);
        return ResponseEntity.ok(
                new AuthResponse("رمز عبور با موفقیت تغییر یافت", null)
        );
    }
}
