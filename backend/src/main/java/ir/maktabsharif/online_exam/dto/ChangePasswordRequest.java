package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChangePasswordRequest {

    @NotBlank(message = "رمز عبور فعلی الزامی است")
    private String currentPassword;

    @NotBlank(message = "رمز عبور جدید الزامی است")
    @Size(min = 4, message = "رمز عبور جدید باید حداقل ۴ کاراکتر باشد")
    private String newPassword;
}
