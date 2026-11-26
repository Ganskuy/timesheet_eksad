package com.eksad.timesheet.projects;

import static org.springframework.http.HttpStatus.*;

import com.eksad.timesheet.audit.Audit;
import com.eksad.timesheet.users.Accounts.User;
import jakarta.validation.constraints.*;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProjectService {
  public record Create(
      @NotBlank @Pattern(regexp = "[A-Za-z0-9][A-Za-z0-9_-]{0,31}") String code,
      @NotBlank @Size(max = 120) String name) {}

  private final Projects projects;
  private final Audit audit;

  public ProjectService(Projects projects, Audit audit) {
    this.projects = projects;
    this.audit = audit;
  }

  public List<Projects.Choice> choices() {
    return projects.findByActiveTrueOrderByCode();
  }

  @Transactional
  public Projects.Choice create(User user, Create input) {
    if (!user.admin())
      throw new ResponseStatusException(FORBIDDEN, "Administrator access required");
    String code = input.code().toUpperCase(Locale.ROOT);
    if (projects.insert(code, input.name().strip()) == 0)
      throw new ResponseStatusException(CONFLICT, "Project code is already registered");
    var project = projects.findByCode(code).orElseThrow();
    audit.record(user.id(), "create", "project", project.id(), "success");
    return project;
  }
}
