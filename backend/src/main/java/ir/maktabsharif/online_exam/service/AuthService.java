package ir.maktabsharif.online_exam.service;

import ir.maktabsharif.online_exam.dto.ChangePasswordRequest;
import ir.maktabsharif.online_exam.dto.LoginRequest;
import ir.maktabsharif.online_exam.dto.RegisterRequest;
import ir.maktabsharif.online_exam.dto.UpdateProfileRequest;
import ir.maktabsharif.online_exam.dto.UserDto;
import ir.maktabsharif.online_exam.enums.Role;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.enums.UserStatus;
import ir.maktabsharif.online_exam.repository.UserRepository;
import ir.maktabsharif.online_exam.security.JwtService;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final MinioService minioService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService, MinioService minioService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.minioService = minioService;
    }

    @PostConstruct
    public void seedInitialAdmin() {
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .firstName("مدیر")
                    .lastName("سامانه")
                    .nationalCode("0000000000")
                    .email("admin@maktab.ir")
                    .role(Role.ADMIN)
                    .status(UserStatus.APPROVED)
                    .build();
            userRepository.save(admin);
        }
    }

    @Transactional
    public UserDto register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("این نام کاربری قبلاً ثبت شده است");
        }
        if (userRepository.existsByNationalCode(request.getNationalCode())) {
            throw new IllegalArgumentException("این کد ملی قبلاً در سامانه ثبت شده است");
        }

        if (request.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("امکان ثبت نام مستقیم به عنوان مدیر وجود ندارد");
        }

        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .nationalCode(request.getNationalCode())
                .email(request.getEmail())
                .role(request.getRole())
                .status(UserStatus.PENDING)
                .build();

        User savedUser = userRepository.save(user);
        return UserDto.fromEntity(savedUser);
    }

    public UserDto login(LoginRequest request, HttpServletResponse response) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("نام کاربری یا رمز عبور اشتباه است"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("نام کاربری یا رمز عبور اشتباه است");
        }

        if (user.getStatus() == UserStatus.PENDING) {
            throw new IllegalStateException("حساب کاربری شما هنوز توسط مدیر سامانه تایید نشده است");
        }
        if (user.getStatus() == UserStatus.REJECTED) {
            throw new IllegalStateException("درخواست عضویت شما توسط مدیر سامانه رد شده است");
        }

        String token = jwtService.generateToken(user);
        jwtService.setJwtCookie(response, token);

        return UserDto.fromEntity(user);
    }

    public void logout(HttpServletResponse response) {
        jwtService.clearJwtCookie(response);
    }

    public UserDto getCurrentUser(User user) {
        if (user == null) {
            throw new IllegalArgumentException("کاربر وارد نشده است");
        }
        return UserDto.fromEntity(user);
    }

    public void changePassword(User user, ChangePasswordRequest request) {
        if (user == null) {
            throw new IllegalArgumentException("کاربر وارد نشده است");
        }
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("رمز عبور فعلی اشتباه است");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public UserDto updateProfile(User user, UpdateProfileRequest request) {
        if (user == null) {
            throw new IllegalArgumentException("کاربر وارد نشده است");
        }
        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setEmail(request.getEmail() != null && !request.getEmail().trim().isEmpty()
                ? request.getEmail().trim()
                : null);
        User saved = userRepository.save(user);
        return UserDto.fromEntity(saved);
    }

    public UserDto updateAvatar(User user, MultipartFile file) {
        if (user == null) {
            throw new IllegalArgumentException("کاربر وارد نشده است");
        }
        String url = minioService.uploadAvatar(user.getId(), file);
        user.setProfileImageUrl(url);
        User saved = userRepository.save(user);
        return UserDto.fromEntity(saved);
    }
}
