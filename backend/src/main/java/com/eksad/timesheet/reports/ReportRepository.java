package com.eksad.timesheet.reports;

import com.eksad.timesheet.timesheets.*;
import java.util.List;
import org.springframework.jdbc.core.namedparam.*;
import org.springframework.stereotype.Repository;

@Repository
public class ReportRepository {
  static final int GROUP_LIMIT = 10000;

  static void checkSize(int count) {
    if (count > GROUP_LIMIT)
      throw new org.springframework.web.server.ResponseStatusException(
          org.springframework.http.HttpStatus.BAD_REQUEST,
          "Narrow the date, project or user filter to at most 10000 report groups");
  }

  public record Group(
      long userId,
      String userName,
      long projectId,
      String projectName,
      long entries,
      long minutes) {}

  final NamedParameterJdbcTemplate sql;

  public ReportRepository(NamedParameterJdbcTemplate sql) {
    this.sql = sql;
  }

  public List<Group> groups(Filter f) {
    var p = new MapSqlParameterSource();
    var groups =
        sql.query(
            "select u.id,u.name,p.id,p.name,count(*),sum(duration_minutes) from timesheets t join"
                + " users u on u.id=t.user_id join projects p on p.id=t.project_id"
                + Entries.where(f, p)
                + " group by u.id,p.id order by u.id,p.id limit "
                + (GROUP_LIMIT + 1),
            p,
            (r, i) ->
                new Group(
                    r.getLong(1),
                    r.getString(2),
                    r.getLong(3),
                    r.getString(4),
                    r.getLong(5),
                    r.getLong(6)));
    checkSize(groups.size());
    return groups;
  }

  public record Day(java.time.LocalDate day, long minutes) {}

  public List<Day> trend(Filter f) {
    var p = new MapSqlParameterSource();
    return sql.query(
        "select * from (select work_date,sum(duration_minutes) as minutes from timesheets"
            + Entries.where(f, p)
            + " group by work_date order by work_date desc limit 30) recent order by work_date",
        p,
        (r, i) -> new Day(r.getObject(1, java.time.LocalDate.class), r.getLong(2)));
  }
}
