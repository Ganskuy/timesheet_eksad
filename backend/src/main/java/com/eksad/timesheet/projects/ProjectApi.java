package com.eksad.timesheet.projects;

import java.util.List;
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
}
