package com.eksad.timesheet.reports;

import static org.springframework.http.HttpStatus.*;

import com.eksad.timesheet.reports.UserReportDirectory.Person;
import com.eksad.timesheet.reports.UserReportDirectory.ProjectTotal;
import com.eksad.timesheet.users.Accounts.User;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserReportService {
  public record UserSummary(long id, String name, String email, List<ProjectTotal> projects) {}

  public record UsersPage(List<UserSummary> users, boolean hasNext) {}

  private final UserReportDirectory directory;

  public UserReportService(UserReportDirectory directory) {
    this.directory = directory;
  }

  @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
  public UsersPage list(User actor, int page, int size) {
    requireAdmin(actor);
    var people = directory.page(page, size);
    if (people.isEmpty()) return new UsersPage(List.of(), false);
    boolean hasNext = people.size() > size;
    var selected = people.subList(0, Math.min(size, people.size()));
    var totals =
        directory.totals(selected.stream().map(Person::id).toList()).stream()
            .collect(Collectors.groupingBy(ProjectTotal::userId));
    return new UsersPage(
        selected.stream()
            .map(
                user ->
                    new UserSummary(
                        user.id(),
                        user.name(),
                        user.email(),
                        totals.getOrDefault(user.id(), List.of())))
            .toList(),
        hasNext);
  }

  public Person inspect(User actor, long id) {
    requireAdmin(actor);
    return directory
        .user(id)
        .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User report unavailable"));
  }

  private void requireAdmin(User actor) {
    if (!actor.admin())
      throw new ResponseStatusException(FORBIDDEN, "Administrator access required");
  }
}
