package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.Role;
import ir.maktabsharif.online_exam.entity.UserStatus;

public class UpdateUserRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String nationalCode;
    private Role role;
    private UserStatus status;

    public UpdateUserRequest() {
    }

    public UpdateUserRequest(String firstName, String lastName, String email, String nationalCode, Role role, UserStatus status) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.nationalCode = nationalCode;
        this.role = role;
        this.status = status;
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getNationalCode() {
        return nationalCode;
    }

    public void setNationalCode(String nationalCode) {
        this.nationalCode = nationalCode;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public UserStatus getStatus() {
        return status;
    }

    public void setStatus(UserStatus status) {
        this.status = status;
    }
}
