package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.Role;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.entity.UserStatus;

public class UserDto {
    private Long id;
    private String username;
    private String firstName;
    private String lastName;
    private String nationalCode;
    private String email;
    private Role role;
    private UserStatus status;

    public UserDto() {
    }

    public UserDto(Long id, String username, String firstName, String lastName, String nationalCode, String email, Role role, UserStatus status) {
        this.id = id;
        this.username = username;
        this.firstName = firstName;
        this.lastName = lastName;
        this.nationalCode = nationalCode;
        this.email = email;
        this.role = role;
        this.status = status;
    }

    public static UserDto fromEntity(User user) {
        return new UserDto(
                user.getId(),
                user.getUsername(),
                user.getFirstName(),
                user.getLastName(),
                user.getNationalCode(),
                user.getEmail(),
                user.getRole(),
                user.getStatus()
        );
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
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

    public UserStatus getStatus() {
        return status;
    }

    public void setStatus(UserStatus status) {
        this.status = status;
    }
}
