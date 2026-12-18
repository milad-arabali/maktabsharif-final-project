package ir.maktabsharif.online_exam.dto;

import ir.maktabsharif.online_exam.entity.Role;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.entity.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private Long id;
    private String username;
    private String firstName;
    private String lastName;
    private String nationalCode;
    private String email;
    private Role role;
    private UserStatus status;

    public static UserDto fromEntity(User user) {
        return UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .nationalCode(user.getNationalCode())
                .email(user.getEmail())
                .role(user.getRole())
                .status(user.getStatus())
                .build();
    }
}
