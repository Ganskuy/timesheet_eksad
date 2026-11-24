package com.eksad.timesheet.reports;

import com.eksad.timesheet.timesheets.Filter;
import com.eksad.timesheet.users.Accounts.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class ReportApi {
  private final ReportService service;

  public ReportApi(ReportService service) {
    this.service = service;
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
}
