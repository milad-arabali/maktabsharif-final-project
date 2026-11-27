package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank(message = "نام کاربری الزامی است")
    @Size(min = 3, max = 50, message = "نام کاربری باید بین ۳ تا ۵۰ کاراکتر باشد")
    private String username;

    @NotBlank(message = "رمز عبور الزامی است")
    @Size(min = 6, message = "رمز عبور حداقل باید ۶ کاراکتر باشد")
    private String password;

    @NotBlank(message = "نام الزامی است")
    private String firstName;

    @NotBlank(message = "نام خانوادگی الزامی است")
    private String lastName;

    @NotBlank(message = "کد ملی الزامی است")
    @Size(min = 10, max = 10, message = "کد ملی باید ۱۰ رقم باشد")
    private String nationalCode;

    private String email;

    @NotNull(message = "نقش کاربری (استاد یا دانشجو) الزامی است")
    private Role role;

    public RegisterRequest() {
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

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

    public String getNationalCode() {
        return nationalCode;
    }

    public void setNationalCode(String nationalCode) {
        this.nationalCode = nationalCode;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}
