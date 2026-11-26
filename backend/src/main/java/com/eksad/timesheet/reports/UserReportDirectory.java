package com.eksad.timesheet.reports;

import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class UserReportDirectory {
  public record Person(long id, String name, String email) {}

  public record ProjectTotal(
      long userId, long projectId, String projectName, long entries, long minutes) {}

  private final JdbcClient sql;

  public UserReportDirectory(JdbcClient sql) {
    this.sql = sql;
  }

  public List<Person> page(int page, int size) {
    return sql.sql(
            "select id,name,email from users where role='USER' order by id limit :size offset"
                + " :offset")
        .param("size", size + 1)
        .param("offset", (long) page * size)
        .query(Person.class)
        .list();
  }

  public Optional<Person> user(long id) {
    return sql.sql("select id,name,email from users where id=? and role='USER'")
        .param(id)
        .query(Person.class)
        .optional();
  }

  public List<ProjectTotal> totals(List<Long> ids) {
    return sql.sql(
            """
            select t.user_id,t.project_id,p.name as project_name,count(*) as entries,
                   sum(t.duration_minutes) as minutes
            from timesheets t join projects p on p.id=t.project_id
            where t.user_id in (:ids)
            group by t.user_id,t.project_id,p.name
            order by t.user_id,t.project_id
            """)
        .param("ids", ids)
        .query(ProjectTotal.class)
        .list();
  }
}
