package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    @NotBlank(message = "نام کاربری الزامی است")
    private String username;

    @NotBlank(message = "رمز عبور الزامی است")
    private String password;
}
