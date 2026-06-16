package com.example.taskmanager.api;

import com.example.taskmanager.model.User;
import com.example.taskmanager.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> register(@Valid @RequestBody RegisterRequest req) {
        User u = authService.register(req.username, req.password);
        return Map.of("id", u.getId(), "username", u.getUsername());
    }

    public record RegisterRequest(
        @NotBlank String username,
        @NotBlank String password
    ) {}
}

