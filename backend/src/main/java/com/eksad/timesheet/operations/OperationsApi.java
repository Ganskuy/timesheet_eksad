package com.eksad.timesheet.operations;

import com.eksad.timesheet.users.Accounts.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class OperationsApi {
  private final ProjectionStatus status;

  public OperationsApi(ProjectionStatus status) {
    this.status = status;
  }

  @GetMapping("/api/operations/cdc")
  public ProjectionStatus.Status status(@AuthenticationPrincipal User user) {
    return status.status(user);
  }
}
