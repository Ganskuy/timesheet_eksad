package com.eksad.timesheet.reports;

import com.eksad.timesheet.timesheets.Filter;
import com.eksad.timesheet.users.Accounts.User;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ReportService {
  public record Report(
      long totalMinutes,
      long totalEntries,
      String formatted,
      String source,
      List<ReportRepository.Group> groups) {}

  private final ReportRepository repo;
  private final MongoReportRepository mongo;
  private final String source;

  public ReportService(
      ReportRepository repo,
      @org.springframework.context.annotation.Lazy MongoReportRepository mongo,
      @org.springframework.beans.factory.annotation.Value("${REPORT_SOURCE:postgresql}")
          String source) {
    this.repo = repo;
    this.mongo = mongo;
    this.source = source;
    if (!List.of("postgresql", "mongodb").contains(source))
      throw new IllegalArgumentException("Unknown report source");
  }

  public Report report(User actor, Filter filter) {
    var scoped = filter.scoped(actor);
    var groups = source.equals("mongodb") ? mongo.groups(scoped) : repo.groups(scoped);
    long minutes = groups.stream().mapToLong(ReportRepository.Group::minutes).sum();
    return new Report(
        minutes,
        groups.stream().mapToLong(ReportRepository.Group::entries).sum(),
        "%dh %02dm".formatted(minutes / 60, minutes % 60),
        source,
        groups);
  }

  public List<ReportRepository.Day> trend(User u, Filter f) {
    return repo.trend(f.scoped(u));
  }
}
