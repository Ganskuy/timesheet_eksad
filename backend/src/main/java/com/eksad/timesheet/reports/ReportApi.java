package com.eksad.timesheet.reports;

import com.eksad.timesheet.timesheets.Filter;
import com.eksad.timesheet.users.Accounts.User;
import jakarta.validation.constraints.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class ReportApi {
  private final ReportService service;
  private final UserReportService users;

  public ReportApi(ReportService service, UserReportService users) {
    this.service = service;
    this.users = users;
  }

  @GetMapping("/api/reports/timesheets")
  public ReportService.Report get(
      @AuthenticationPrincipal User u,
      @org.springdoc.core.annotations.ParameterObject @ModelAttribute Filter filter) {
    return service.report(u, filter);
  }

  @GetMapping("/api/reports/activity-trend")
  public java.util.List<ReportRepository.Day> trend(
      @AuthenticationPrincipal User u,
      @org.springdoc.core.annotations.ParameterObject @ModelAttribute Filter f) {
    return service.trend(u, f);
  }

  @GetMapping("/api/reports/users")
  public UserReportService.UsersPage users(
      @AuthenticationPrincipal User actor,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(50) int size) {
    return users.list(actor, page, size);
  }

  @GetMapping("/api/reports/users/{id}")
  public UserReportDirectory.Person userReport(
      @AuthenticationPrincipal User actor, @PathVariable @Positive long id) {
    return users.inspect(actor, id);
  }
}
