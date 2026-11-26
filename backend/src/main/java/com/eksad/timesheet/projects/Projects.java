package com.eksad.timesheet.projects;

import jakarta.persistence.*;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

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

  List<Choice> findByActiveTrueOrderByCode();

  Optional<Choice> findByCode(String code);

  @Modifying
  @Query(
      value = "insert into projects(code,name) values (?1,?2) on conflict (code) do nothing",
      nativeQuery = true)
  int insert(String code, String name);

  boolean existsByIdAndActiveTrue(long id);
}
