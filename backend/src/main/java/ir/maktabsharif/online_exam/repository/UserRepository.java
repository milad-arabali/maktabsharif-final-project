package ir.maktabsharif.online_exam.repository;

import ir.maktabsharif.online_exam.entity.Role;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.entity.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByNationalCode(String nationalCode);

    List<User> findByRole(Role role);

    List<User> findByStatus(UserStatus status);

    List<User> findByRoleAndStatus(Role role, UserStatus status);
}
