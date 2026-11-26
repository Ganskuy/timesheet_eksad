package com.eksad.timesheet.timesheets;

import static org.springframework.http.HttpStatus.*;

import com.eksad.timesheet.audit.Audit;
import com.eksad.timesheet.projects.Projects;
import com.eksad.timesheet.users.Accounts.User;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TimeService {
  private final Entries entries;
  private final Projects projects;
  private final Audit audit;

  public TimeService(Entries entries, Projects projects, Audit audit) {
    this.entries = entries;
    this.projects = projects;
    this.audit = audit;
  }

  public List<Entries.Entry> list(User actor, Filter filter, int page, int size) {
    return entries.list(filter.scoped(actor), page, size);
  }

  public Entries.Entry read(User actor, long id, boolean mutate) {
    var row =
        entries
            .get(id, mutate)
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Entry unavailable"));
    if (actor.id() != row.userId() && (mutate || !actor.admin()))
      throw new ResponseStatusException(FORBIDDEN, "Entry access denied");
    return row;
  }

  @Transactional
  public Entries.Entry save(User actor, Long id, Entries.Input body) {
    var old = id == null ? null : read(actor, id, true);
    if ((old == null || body.project_id() != old.projectId())
        && !projects.existsByIdAndActiveTrue(body.project_id())) {
      var error = new ResponseStatusException(BAD_REQUEST, "Select an active project");
      error.getBody().setProperty("fields", Map.of("project_id", error.getReason()));
      throw error;
    }
    var row = entries.save(id, actor.id(), body);
    audit.record(actor.id(), id == null ? "create" : "update", "timesheet", row.id(), "success");
    return row;
  }

  @Transactional
  public void delete(User actor, long id) {
    read(actor, id, true);
    entries.delete(id, actor.id());
    audit.record(actor.id(), "delete", "timesheet", id, "success");
  }
}
