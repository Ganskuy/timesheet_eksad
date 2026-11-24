package com.eksad.timesheet.timesheets;

import static org.springframework.http.HttpStatus.*;

import com.eksad.timesheet.users.Accounts.User;
import java.time.LocalDate;
import org.springframework.web.server.ResponseStatusException;

public record Filter(LocalDate date_from, LocalDate date_to, Long project_id, Long user_id) {
  public Filter scoped(User actor) {
    if (date_from != null && date_to != null && date_from.isAfter(date_to))
      throw new ResponseStatusException(BAD_REQUEST, "Start date exceeds end date");
    if (!actor.admin() && user_id != null && user_id != actor.id())
      throw new ResponseStatusException(FORBIDDEN, "User filter unavailable");
    return actor.admin() ? this : new Filter(date_from, date_to, project_id, actor.id());
  }
}
