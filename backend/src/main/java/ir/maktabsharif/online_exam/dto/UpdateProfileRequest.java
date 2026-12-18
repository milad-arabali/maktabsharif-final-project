package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {

    @NotBlank(message = "نام الزامی است")
    @Size(max = 50, message = "نام حداکثر ۵۰ کاراکتر می‌تواند باشد")
    private String firstName;

    @NotBlank(message = "نام خانوادگی الزامی است")
    @Size(max = 50, message = "نام خانوادگی حداکثر ۵۰ کاراکتر می‌تواند باشد")
    private String lastName;

    @Email(message = "فرمت ایمیل معتبر نیست")
    private String email;
}
