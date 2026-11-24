package com.eksad.timesheet.projects;

import jakarta.persistence.*;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
@Table(name = "projects")
class Project {
  @Id Long id;
  String code;
  String name;
  boolean active;
}

public interface Projects extends JpaRepository<Project, Long> {
  record Choice(long id, String name, String code) {}

  List<Choice> findTop100ByActiveTrueOrderByCode();

  boolean existsByIdAndActiveTrue(long id);
}
