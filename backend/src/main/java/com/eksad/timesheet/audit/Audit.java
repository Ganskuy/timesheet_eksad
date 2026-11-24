package com.eksad.timesheet.audit;

import org.slf4j.MDC;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class Audit {
  private final JdbcTemplate sql;

  public Audit(JdbcTemplate sql) {
    this.sql = sql;
  }

  public void record(Long actor, String action, String type, Long resource, String outcome) {
    sql.update(
        "insert into audit_events(actor_id,action,resource_type,resource_id,outcome,correlation_id)"
            + " values(?,?,?,?,?,?)",
        actor,
        action,
        type,
        resource,
        outcome,
        MDC.get("correlationId"));
  }
}
