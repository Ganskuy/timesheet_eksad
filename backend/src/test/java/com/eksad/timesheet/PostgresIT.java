package com.eksad.timesheet;

import static org.junit.jupiter.api.Assertions.*;

import java.sql.*;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.testcontainers.postgresql.PostgreSQLContainer;

class PostgresIT {
  @Test
  void migrationConstraintsAndRollback() throws SQLException {
    try (var pg =
        new PostgreSQLContainer(
                System.getProperty("test.postgres.image", "postgres:16.13-bookworm"))
            .withInitScript("test-roles.sql")) {
      pg.start();
      var flyway =
          Flyway.configure().dataSource(pg.getJdbcUrl(), pg.getUsername(), pg.getPassword()).load();
      flyway.migrate();
      flyway.validate();
      try (var c =
              DriverManager.getConnection(pg.getJdbcUrl(), pg.getUsername(), pg.getPassword());
          var s = c.createStatement()) {
        c.setAutoCommit(false);
        s.executeUpdate(
            "insert into users(name,email,password_hash,role)"
                + " values('Fixture','fixture@example.test','unused','USER')");
        assertThrows(
            SQLException.class,
            () ->
                s.executeUpdate(
                    "insert into timesheets(user_id,project_id,work_date,activity,duration_minutes)"
                        + " values(1,1,current_date,'Test',0)"));
        c.rollback();
        try (var rows = s.executeQuery("select count(*) from users")) {
          rows.next();
          assertEquals(0, rows.getLong(1));
        }
      }
    }
  }
}
