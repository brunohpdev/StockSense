package com.stocksense.backend.service;

import com.stocksense.backend.domain.AppUser;
import com.stocksense.backend.dto.ApiDtos.*;
import com.stocksense.backend.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

@Service
public class AuthService {
    private final AppUserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwt;
    private final String dummy;

    public AuthService(AppUserRepository users, PasswordEncoder passwords, JwtEncoder jwt) {
        this.users = users;
        this.passwords = passwords;
        this.jwt = jwt;
        this.dummy = passwords.encode(UUID.randomUUID().toString());
    }

    static String email(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }

    static void checkPassword(String value) {
        if (value.getBytes(StandardCharsets.UTF_8).length > 72 || value.length() < 10)
            throw ApiException.badRequest("Senha deve ter pelo menos 10 caracteres e no máximo 72 bytes.");
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        AppUser user = users.findByEmail(email(request.email())).orElse(null);
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72 || !passwords.matches(request.password(), user == null ? dummy : user.passwordHash) || user == null)
            throw new ApiException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos.");
        Instant now = Instant.now();
        long expires = 3600;
        JwtClaimsSet claims = JwtClaimsSet.builder().issuer("stocksense").subject(user.id.toString()).issuedAt(now).expiresAt(now.plusSeconds(expires)).claim("role", user.role.name()).build();
        String token = jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        return new LoginResponse(token, "Bearer", expires, Views.user(user));
    }

    @Transactional(readOnly = true)
    public UserView me(Long id) {
        return Views.user(require(id));
    }

    public AppUser require(Long id) {
        return users.findById(id).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Usuário não encontrado."));
    }

    @Transactional
    public UserView create(UserRequest request) {
        checkPassword(request.password());
        String normalized = email(request.email());
        if (users.existsByEmail(normalized)) throw ApiException.conflict("E-mail já cadastrado.");
        return Views.user(users.save(new AppUser(request.name().trim(), normalized, passwords.encode(request.password()), request.role())));
    }

    @Transactional(readOnly = true)
    public List<UserView> list() {
        return users.findAll().stream().map(Views::user).toList();
    }
}
