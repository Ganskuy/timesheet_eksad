package com.eksad.timesheet;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.eksad.timesheet.audit.Audit;
import com.eksad.timesheet.projects.ProjectService;
import com.eksad.timesheet.projects.Projects;
import com.eksad.timesheet.reports.UserReportDirectory;
import com.eksad.timesheet.reports.UserReportService;
import com.eksad.timesheet.users.Accounts.User;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class ProjectAndUserReportTest {
  private final User admin = new User(1, "Admin", "admin@example.test", "ADMIN", true, 0);
  private final User user = new User(2, "User", "user@example.test", "USER", true, 0);

  @Test
  void onlyAdminsCanCreateProjectsAndDuplicateCodesProduceConflict() {
    var projects = mock(Projects.class);
    var audit = mock(Audit.class);
    var service = new ProjectService(projects, audit);
    var input = new ProjectService.Create("delivery-2", " Delivery ");
    assertEquals(
        HttpStatus.FORBIDDEN,
        assertThrows(ResponseStatusException.class, () -> service.create(user, input))
            .getStatusCode());
    verifyNoInteractions(projects, audit);
    when(projects.insert("DELIVERY-2", "Delivery")).thenReturn(1, 0);
    var created = new Projects.Choice(7, "Delivery", "DELIVERY-2");
    when(projects.findByCode("DELIVERY-2")).thenReturn(Optional.of(created));
    assertEquals(created, service.create(admin, input));
    assertEquals(
        HttpStatus.CONFLICT,
        assertThrows(ResponseStatusException.class, () -> service.create(admin, input))
            .getStatusCode());
    verify(audit).record(1L, "create", "project", 7L, "success");
    verifyNoMoreInteractions(audit);
  }

  @Test
  void userDirectoryPreservesEmptyUsersAndAggregatesOnlyTheCurrentPage() {
    var directory = mock(UserReportDirectory.class);
    var service = new UserReportService(directory);
    var person = new UserReportDirectory.Person(2, "User", "user@example.test");
    var other = new UserReportDirectory.Person(3, "Analyst", "analyst@example.test");
    var overflow = new UserReportDirectory.Person(4, "Next", "next@example.test");
    when(directory.page(0, 2)).thenReturn(List.of(person, other, overflow));
    var total = new UserReportDirectory.ProjectTotal(3, 1, "Delivery", 2, 90);
    when(directory.totals(List.of(2L, 3L))).thenReturn(List.of(total));
    var page = service.list(admin, 0, 2);
    assertTrue(page.hasNext());
    assertEquals(
        List.of(2L, 3L), page.users().stream().map(UserReportService.UserSummary::id).toList());
    assertTrue(page.users().getFirst().projects().isEmpty());
    assertEquals(List.of(total), page.users().getLast().projects());
    verify(directory).totals(List.of(2L, 3L));
  }

  @Test
  void userReportsNeverLookUpPersonalDataForRegularUsers() {
    var directory = mock(UserReportDirectory.class);
    var service = new UserReportService(directory);
    assertEquals(
        HttpStatus.FORBIDDEN,
        assertThrows(ResponseStatusException.class, () -> service.list(user, 0, 10))
            .getStatusCode());
    assertEquals(
        HttpStatus.FORBIDDEN,
        assertThrows(ResponseStatusException.class, () -> service.inspect(user, 2))
            .getStatusCode());
    verifyNoInteractions(directory);
    assertEquals(
        HttpStatus.NOT_FOUND,
        assertThrows(ResponseStatusException.class, () -> service.inspect(admin, 1))
            .getStatusCode());
  }
}
