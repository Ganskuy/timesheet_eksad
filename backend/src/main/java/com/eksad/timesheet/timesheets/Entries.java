package com.eksad.timesheet.timesheets;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.*;
import org.springframework.jdbc.core.namedparam.*;
import org.springframework.stereotype.Repository;

@Repository
public class Entries {
  public record Input(
      @NotNull LocalDate work_date,
      @NotNull @Positive Long project_id,
      @NotBlank @Size(max = 240) String activity,
      @NotNull @Positive Integer duration_minutes,
      @Size(max = 2000) String notes) {}

  public record Entry(
      long id,
      long userId,
      long projectId,
      LocalDate workDate,
      String activity,
      int durationMinutes,
      String notes) {}

  private final NamedParameterJdbcTemplate db;

  public Entries(NamedParameterJdbcTemplate db) {
    this.db = db;
  }

  public static String where(Filter f, MapSqlParameterSource p) {
    var clauses = new ArrayList<String>();
    if (f.user_id() != null) {
      clauses.add("user_id=:uid");
      p.addValue("uid", f.user_id());
    }
    if (f.project_id() != null) {
      clauses.add("project_id=:pid");
      p.addValue("pid", f.project_id());
    }
    if (f.date_from() != null) {
      clauses.add("work_date>=:start");
      p.addValue("start", f.date_from());
    }
    if (f.date_to() != null) {
      clauses.add("work_date<=:end");
      p.addValue("end", f.date_to());
    }
    return clauses.isEmpty() ? "" : " where " + String.join(" and ", clauses);
  }

  private static final String FIELDS =
      "id,user_id,project_id,work_date,activity,duration_minutes,notes";
  private static final org.springframework.jdbc.core.RowMapper<Entry> MAPPER =
      (rs, i) ->
          new Entry(
              rs.getLong("id"),
              rs.getLong("user_id"),
              rs.getLong("project_id"),
              rs.getObject("work_date", LocalDate.class),
              rs.getString("activity"),
              rs.getInt("duration_minutes"),
              rs.getString("notes"));

  public List<Entry> list(Filter f, int page, int size) {
    var p = new MapSqlParameterSource().addValue("n", size).addValue("offset", (long) page * size);
    return db.query(
        "select "
            + FIELDS
            + " from timesheets"
            + where(f, p)
            + " order by work_date desc,id desc limit :n offset :offset",
        p,
        MAPPER);
  }

  public Optional<Entry> get(long id, boolean lock) {
    return db
        .query(
            "select " + FIELDS + " from timesheets where id=:id" + (lock ? " for update" : ""),
            Map.of("id", id),
            MAPPER)
        .stream()
        .findFirst();
  }

  public Entry save(Long id, long owner, Input b) {
    var params =
        new MapSqlParameterSource()
            .addValue("owner", owner)
            .addValue("pid", b.project_id())
            .addValue("day", b.work_date())
            .addValue("activity", b.activity().trim())
            .addValue("duration", b.duration_minutes())
            .addValue("notes", b.notes())
            .addValue("id", id);
    var query =
        id == null
            ? "insert into timesheets(user_id,project_id,work_date,activity,duration_minutes,notes)"
                + " values(:owner,:pid,:day,:activity,:duration,:notes)"
            : "update timesheets set"
                  + " project_id=:pid,work_date=:day,activity=:activity,duration_minutes=:duration,notes=:notes,updated_at=now()"
                  + " where id=:id and user_id=:owner";
    return db.queryForObject(query + " returning " + FIELDS, params, MAPPER);
  }

  public void delete(long id, long owner) {
    db.update(
        "delete from timesheets where id=:id and user_id=:uid", Map.of("id", id, "uid", owner));
  }
}
