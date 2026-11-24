package com.eksad.timesheet.users;

import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class Accounts {
  public record User(
      long id,
      String name,
      String email,
      String role,
      boolean active,
      @com.fasterxml.jackson.annotation.JsonIgnore long sessionVersion) {
    public boolean admin() {
      return "ADMIN".equals(role);
    }
  }

  public record Credential(long id, String passwordHash, boolean active) {}

  private final JdbcClient sql;

  public Accounts(JdbcClient sql) {
    this.sql = sql;
  }

  private static final String FIELDS = "id,name,email,role,active,session_version";

  public Optional<User> get(long id) {
    return sql.sql("select " + FIELDS + " from users where id=?")
        .param(id)
        .query(User.class)
        .optional();
  }

  public Optional<Credential> credential(String email) {
    return sql.sql("select id,password_hash,active from users where lower(email)=lower(?)")
        .param(email)
        .query(Credential.class)
        .optional();
  }

  public List<User> list(int page, int size) {
    return sql.sql("select " + FIELDS + " from users order by id limit ? offset ?")
        .params(size, (long) page * size)
        .query(User.class)
        .list();
  }

  public User create(String name, String email, String hash, String role) {
    return sql.sql(
            "insert into users(name,email,password_hash,role) values(?,?,?,?) returning " + FIELDS)
        .params(name, email, hash, role)
        .query(User.class)
        .single();
  }

  public Optional<User> update(long id, String name, String role, Boolean active) {
    return sql.sql(
            "update users set session_version=session_version+case when active and ? is false then"
                + " 1 else 0"
                + " end,name=coalesce(?,name),role=coalesce(?,role),active=coalesce(?,active),updated_at=now()"
                + " where id=? returning "
                + FIELDS)
        .params(active, name, role, active, id)
        .query(User.class)
        .optional();
  }
}
