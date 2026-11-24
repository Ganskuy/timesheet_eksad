package com.eksad.timesheet.auth;

import com.eksad.timesheet.users.Accounts.User;
import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthApi {
  public record Login(
      @NotBlank @Size(max = 254) String email, @NotBlank @Size(max = 72) String password) {}

  private final AuthService service;

  public AuthApi(AuthService service) {
    this.service = service;
  }

  @io.swagger.v3.oas.annotations.security.SecurityRequirements
  @GetMapping("/auth/csrf")
  public Map<String, String> csrf(
      @io.swagger.v3.oas.annotations.Parameter(hidden = true) CsrfToken token) {
    return Map.of("token", token.getToken());
  }

  @io.swagger.v3.oas.annotations.security.SecurityRequirements
  @PostMapping("/auth/login")
  public User login(@RequestBody @Valid Login body, HttpServletRequest req) {
    var user = service.login(body.email(), body.password());
    var old = req.getSession(false);
    if (old != null) old.invalidate();
    req.getSession(true).setAttribute("uid", user.id());
    req.getSession().setAttribute("version", user.sessionVersion());
    return user;
  }

  @PostMapping("/auth/logout")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void logout(@AuthenticationPrincipal User user, HttpServletRequest req) {
    service.logout(user);
    req.getSession().invalidate();
  }

  @GetMapping("/me")
  public User me(@AuthenticationPrincipal User user) {
    return user;
  }
}
