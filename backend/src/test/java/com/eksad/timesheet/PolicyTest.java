package com.eksad.timesheet;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.eksad.timesheet.audit.Audit;
import com.eksad.timesheet.projects.Projects;
import com.eksad.timesheet.timesheets.*;
import com.eksad.timesheet.users.Accounts.User;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class PolicyTest {
  final User user = new User(3, "Analyst", "a@example.test", "USER", true, 0);
  final User admin = new User(1, "Admin", "b@example.test", "ADMIN", true, 0);

  @Test
  void personalScopeComesFromAuthenticatedIdentity() {
    var any = new Filter(null, null, null, null);
    assertEquals(3, any.scoped(user).user_id());
    assertNull(any.scoped(admin).user_id());
    assertThrows(
        ResponseStatusException.class, () -> new Filter(null, null, null, 1L).scoped(user));
  }

  @Test
  void rejectReversedDates() {
    var day = LocalDate.of(2026, 2, 28);
    assertThrows(
        ResponseStatusException.class,
        () -> new Filter(day, day.minusDays(1), null, null).scoped(admin));
    assertEquals(day, new Filter(day, day, null, null).scoped(user).date_to());
  }

  @Test
  void administratorCannotWriteOtherOwnersEntry() {
    var db = mock(Entries.class);
    var audit = mock(Audit.class);
    var row = new Entries.Entry(9, 3, 1, LocalDate.now(), "Review", 90, null);
    when(db.get(9, true)).thenReturn(Optional.of(row));
    var service = new TimeService(db, mock(Projects.class), audit);
    assertThrows(ResponseStatusException.class, () -> service.delete(admin, 9));
    verify(db, never()).delete(anyLong(), anyLong());
    verifyNoInteractions(audit);
  }
}
