package com.eksad.timesheet.users;

import com.eksad.timesheet.users.Accounts.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserApi {
  private final UserService service;

  public UserApi(UserService service) {
    this.service = service;
  }

  @GetMapping
  public List<User> list(
      @AuthenticationPrincipal User u,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "25") @Min(1) @Max(100) int size) {
    return service.list(u, page, size);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public User create(@AuthenticationPrincipal User u, @Valid @RequestBody UserService.Create body) {
    return service.create(u, body);
  }

  @PatchMapping("/{id}")
  public User patch(
      @AuthenticationPrincipal User u,
      @PathVariable long id,
      @Valid @RequestBody UserService.Patch body) {
    return service.patch(u, id, body);
  }
}
