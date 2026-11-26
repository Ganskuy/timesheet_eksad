package com.eksad.timesheet.projects;

import com.eksad.timesheet.users.Accounts.User;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class ProjectApi {
  private final ProjectService service;

  public ProjectApi(ProjectService service) {
    this.service = service;
  }

  @GetMapping("/api/projects")
  public List<Projects.Choice> list() {
    return service.choices();
  }

  @PostMapping("/api/projects")
  @ResponseStatus(HttpStatus.CREATED)
  public Projects.Choice create(
      @AuthenticationPrincipal User user, @Valid @RequestBody ProjectService.Create input) {
    return service.create(user, input);
  }
}
