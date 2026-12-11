package ir.maktabsharif.online_exam.config;

import ir.maktabsharif.online_exam.entity.Role;
import ir.maktabsharif.online_exam.entity.User;
import ir.maktabsharif.online_exam.entity.UserStatus;
import ir.maktabsharif.online_exam.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin1234"))
                    .firstName("مدیر")
                    .lastName("سامانه")
                    .nationalCode("0000000000")
                    .email("admin@examportal.ir")
                    .role(Role.ADMIN)
                    .status(UserStatus.APPROVED)
                    .build();

            userRepository.save(admin);
            log.info("Default ADMIN user created -> username: admin | password: admin1234");
        }
    }
}
