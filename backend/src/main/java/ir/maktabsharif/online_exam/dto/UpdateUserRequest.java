package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.Role;
import ir.maktabsharif.online_exam.entity.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateUserRequest {

    @NotBlank(message = "نام الزامی است")
    private String firstName;

    @NotBlank(message = "نام خانوادگی الزامی است")
    private String lastName;

    @NotBlank(message = "کد ملی الزامی است")
    private String nationalCode;

    @Email(message = "فرمت ایمیل نامعتبر است")
    private String email;

    @NotNull(message = "نقش کاربری الزامی است")
    private Role role;

    private UserStatus status;
}
