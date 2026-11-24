package com.eksad.timesheet;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.eksad.timesheet.audit.Audit;
import com.eksad.timesheet.auth.AuthService;
import com.eksad.timesheet.projects.Projects;
import com.eksad.timesheet.reports.*;
import com.eksad.timesheet.timesheets.*;
import com.eksad.timesheet.users.*;
import java.time.LocalDate;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

class ServiceTest {
  private final Accounts accounts = mock(Accounts.class);
  private final Audit audit = mock(Audit.class);
  private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);
  private final Accounts.User owner =
      new Accounts.User(2, "Owner", "user@example.test", "USER", true, 0);
  private final Accounts.User admin =
      new Accounts.User(1, "Admin", "admin@example.test", "ADMIN", true, 0);
  private final String password = "fixture-password";
  private final Filter any = new Filter(null, null, null, null);
  private final Projects projects = mock(Projects.class);
  private final Entries entries = mock(Entries.class);
  private final LocalDate day = LocalDate.of(2026, 2, 28);
  private final Entries.Input body = new Entries.Input(day, 1L, "Review", 90, null);
  private final Entries.Entry row = new Entries.Entry(4, 2, 1, day, "Review", 90, null);

  @Test
  void genericDenialsDoNotLogCredentialOrClaimSuccess() {
    var service = new AuthService(accounts, audit, encoder);
    var missing =
        assertThrows(ResponseStatusException.class, () -> service.login(owner.email(), password));
    String hash = encoder.encode(password);
    when(accounts.credential(owner.email()))
        .thenReturn(Optional.of(new Accounts.Credential(2, hash, false)));
    var disabled =
        assertThrows(ResponseStatusException.class, () -> service.login(owner.email(), password));
    var wrong =
        assertThrows(
            ResponseStatusException.class, () -> service.login(owner.email(), "incorrect"));
    assertEquals(missing.getReason(), disabled.getReason());
    assertEquals(missing.getReason(), wrong.getReason());
    verify(audit, times(3)).record(null, "login", "session", null, "denied");
  }

  @Test
  void loginRechecksAccountBeforeOpeningSession() {
    var service = new AuthService(accounts, audit, encoder);
    when(accounts.credential(owner.email()))
        .thenReturn(Optional.of(new Accounts.Credential(2, encoder.encode(password), true)));
    assertThrows(ResponseStatusException.class, () -> service.login(owner.email(), password));
    when(accounts.get(2)).thenReturn(Optional.of(owner));
    assertEquals(owner, service.login(owner.email(), password));
    service.logout(owner);
    verify(audit).record(2L, "login", "session", null, "success");
    verify(audit).record(2L, "logout", "session", null, "success");
  }

  @Test
  void accountManagementValidatesActorAndByteLength() {
    var service = new UserService(accounts, audit, encoder);
    assertThrows(ResponseStatusException.class, () -> service.list(owner, 0, 25));
    assertThrows(
        ResponseStatusException.class,
        () ->
            service.create(
                admin, new UserService.Create("Owner", owner.email(), "USER", "é".repeat(37))));
    assertThrows(
        ResponseStatusException.class,
        () -> service.patch(admin, 2, new UserService.Patch(null, null, null)));
    verifyNoInteractions(accounts, audit);
    when(accounts.create(eq("Owner"), eq(owner.email()), anyString(), eq("USER")))
        .thenAnswer(
            call -> {
              assertTrue(encoder.matches(password, call.getArgument(2)));
              return owner;
            });
    assertEquals(
        owner,
        service.create(admin, new UserService.Create(" Owner ", owner.email(), "USER", password)));
    when(accounts.update(2, null, "USER", null)).thenReturn(Optional.of(owner));
    assertEquals(owner, service.patch(admin, 2, new UserService.Patch(null, "USER", null)));
    assertThrows(
        ResponseStatusException.class,
        () -> service.patch(admin, 99, new UserService.Patch(null, null, false)));
    when(accounts.list(0, 25)).thenReturn(List.of(owner));
    assertEquals(List.of(owner), service.list(admin, 0, 25));
  }

  @Test
  void editsRetainOldProjectButNewSelectionsMustBeActive() {
    var service = new TimeService(entries, projects, audit);
    assertThrows(ResponseStatusException.class, () -> service.save(owner, null, body));
    when(projects.existsByIdAndActiveTrue(1)).thenReturn(true);
    when(entries.save(null, 2, body)).thenReturn(row);
    assertEquals(row, service.save(owner, null, body));
    verify(audit).record(2L, "create", "timesheet", 4L, "success");
    when(entries.get(4, true)).thenReturn(Optional.of(row));
    when(projects.existsByIdAndActiveTrue(1)).thenReturn(false);
    when(entries.save(4L, 2, body)).thenReturn(row);
    assertEquals(row, service.save(owner, 4L, body));
    var changed = new Entries.Input(day, 5L, "Review", 60, null);
    assertThrows(ResponseStatusException.class, () -> service.save(owner, 4L, changed));
    service.delete(owner, 4);
    verify(entries).delete(4, 2);
    assertThrows(ResponseStatusException.class, () -> service.read(owner, 50, false));
    when(entries.get(4, false)).thenReturn(Optional.of(row));
    assertEquals(row, service.read(admin, 4, false));
    service.list(owner, any, 1, 10);
    verify(entries).list(any.scoped(owner), 1, 10);
  }

  @Test
  void reportingScopesBothReadersAndFormatsExactMinutes() {
    var pg = mock(ReportRepository.class);
    var mongo = mock(MongoReportRepository.class);
    var stored = List.of(new ReportRepository.Group(2, "Owner", 1, "Platform", 2, 120));
    when(pg.groups(any.scoped(owner))).thenReturn(stored);
    var service = new ReportService(pg, mongo, "postgresql");
    assertEquals("2h 00m", service.report(owner, any).formatted());
    service.trend(owner, any);
    verify(pg).trend(any.scoped(owner));
    var alternate = new ReportService(pg, mongo, "mongodb");
    assertEquals(0, alternate.report(owner, any).totalMinutes());
    verify(mongo).groups(any.scoped(owner));
    assertThrows(IllegalArgumentException.class, () -> new ReportService(pg, mongo, "invalid"));
  }
}
