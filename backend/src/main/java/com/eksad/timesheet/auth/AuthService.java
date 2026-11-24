package com.eksad.timesheet.auth;

import static org.springframework.http.HttpStatus.*;

import com.eksad.timesheet.audit.Audit;
import com.eksad.timesheet.users.Accounts;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
  private final Accounts accounts;
  private final Audit audit;
  private final BCryptPasswordEncoder encoder;
  private final String dummy;

  public AuthService(Accounts accounts, Audit audit, BCryptPasswordEncoder encoder) {
    this.accounts = accounts;
    this.audit = audit;
    this.encoder = encoder;
    dummy = encoder.encode(java.util.UUID.randomUUID().toString());
  }

  public Accounts.User login(String email, String password) {
    var credential = accounts.credential(email);
    boolean matched =
        encoder.matches(password, credential.map(Accounts.Credential::passwordHash).orElse(dummy));
    if (!matched || credential.isEmpty() || !credential.get().active()) {
      audit.record(null, "login", "session", null, "denied");
      throw new ResponseStatusException(UNAUTHORIZED, "Invalid email or password");
    }
    var user =
        accounts
            .get(credential.get().id())
            .filter(Accounts.User::active)
            .orElseThrow(
                () -> new ResponseStatusException(UNAUTHORIZED, "Invalid email or password"));
    audit.record(user.id(), "login", "session", null, "success");
    return user;
  }

  public void logout(Accounts.User u) {
    audit.record(u.id(), "logout", "session", null, "success");
  }
}
