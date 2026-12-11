package ir.maktabsharif.online_exam.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UpdateProfileRequest {

    @NotBlank(message = "نام الزامی است")
    @Size(max = 50, message = "نام حداکثر ۵۰ کاراکتر می‌تواند باشد")
    private String firstName;

    @NotBlank(message = "نام خانوادگی الزامی است")
    @Size(max = 50, message = "نام خانوادگی حداکثر ۵۰ کاراکتر می‌تواند باشد")
    private String lastName;

    @Email(message = "فرمت ایمیل معتبر نیست")
    private String email;

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
