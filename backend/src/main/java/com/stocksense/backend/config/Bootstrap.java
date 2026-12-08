package com.stocksense.backend.config;

import com.stocksense.backend.domain.AppUser.Role;
import com.stocksense.backend.dto.ApiDtos.UserRequest;
import com.stocksense.backend.repository.AppUserRepository;
import com.stocksense.backend.service.AuthService;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;

@Configuration
public class Bootstrap {
    @Bean
    ApplicationRunner admin(AppUserRepository users, AuthService auth,
                            ObjectProvider<DemoData> demo,
                            @Value("${app.admin.email}") String email,
                            @Value("${app.admin.password}") String password) {
        return args -> {
            if (email.isBlank() && password.isBlank()) {
                if (users.count() == 0) {
                    throw new IllegalStateException("Set ADMIN_EMAIL and ADMIN_PASSWORD to create the first admin");
                }
                return;
            }
            if (email.isBlank() || password.isBlank()) {
                throw new IllegalStateException("Configure ADMIN_EMAIL and ADMIN_PASSWORD together");
            }
            if (users.count() == 0) {
                auth.create(new UserRequest("Administrador", email, password, Role.ADMIN));
            }
            demo.ifAvailable(data -> data.seed(email));
        };
    }
}
