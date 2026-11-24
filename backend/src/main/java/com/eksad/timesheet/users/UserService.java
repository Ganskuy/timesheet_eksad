package com.eksad.timesheet.users;

import static org.springframework.http.HttpStatus.*;

import com.eksad.timesheet.audit.Audit;
import com.eksad.timesheet.users.Accounts.User;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {
  public record Create(
      @NotBlank @Size(max = 120) String name,
      @NotBlank @Email @Size(max = 254) String email,
      @NotBlank @Pattern(regexp = "ADMIN|USER") String role,
      @NotBlank @Size(min = 12, max = 72) String password) {}

  public record Patch(
      @Pattern(regexp = "(?s).*\\S.*") @Size(max = 120) String name,
      @Pattern(regexp = "ADMIN|USER") String role,
      Boolean active) {}

  private final Accounts accounts;
  private final Audit audit;
  private final BCryptPasswordEncoder encoder;

  public UserService(Accounts accounts, Audit audit, BCryptPasswordEncoder encoder) {
    this.accounts = accounts;
    this.audit = audit;
    this.encoder = encoder;
  }

  private void admin(User u) {
    if (!u.admin()) throw new ResponseStatusException(FORBIDDEN, "Administrator access required");
  }

  public List<User> list(User u, int page, int size) {
    admin(u);
    return accounts.list(page, size);
  }

  @Transactional
  public User create(User u, Create c) {
    admin(u);
    if (c.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
      throw new ResponseStatusException(BAD_REQUEST, "Password exceeds 72 bytes");
    var result =
        accounts.create(c.name().trim(), c.email().trim(), encoder.encode(c.password()), c.role());
    audit.record(u.id(), "create", "user", result.id(), "success");
    return result;
  }

  @Transactional
  public User patch(User u, long id, Patch p) {
    admin(u);
    if (p.name() == null && p.role() == null && p.active() == null)
      throw new ResponseStatusException(BAD_REQUEST, "Provide a change");
    var result =
        accounts
            .update(id, p.name(), p.role(), p.active())
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User unavailable"));
    audit.record(u.id(), "update", "user", id, "success");
    return result;
  }
}
