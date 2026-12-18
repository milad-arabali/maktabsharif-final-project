package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {

    @NotBlank(message = "نام کاربری الزامی است")
    @Size(min = 3, max = 50, message = "نام کاربری باید بین ۳ تا ۵۰ کاراکتر باشد")
    private String username;

    @NotBlank(message = "رمز عبور الزامی است")
    @Size(min = 4, message = "رمز عبور باید حداقل ۴ کاراکتر باشد")
    private String password;

    @NotBlank(message = "نام الزامی است")
    private String firstName;

    @NotBlank(message = "نام خانوادگی الزامی است")
    private String lastName;

    @NotBlank(message = "کد ملی الزامی است")
    @Size(min = 10, max = 10, message = "کد ملی باید دقیقاً ۱۰ رقم باشد")
    private String nationalCode;

    @Email(message = "فرمت ایمیل معتبر نیست")
    private String email;

    @NotNull(message = "نقش کاربری الزامی است")
    private Role role;
}
