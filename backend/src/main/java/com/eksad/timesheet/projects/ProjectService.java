package com.eksad.timesheet.projects;

import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ProjectService {
  private final Projects projects;

  public ProjectService(Projects projects) {
    this.projects = projects;
  }

  public List<Projects.Choice> choices() {
    return projects.findTop100ByActiveTrueOrderByCode();
  }
}
