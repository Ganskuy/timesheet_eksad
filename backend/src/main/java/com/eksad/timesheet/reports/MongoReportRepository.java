package com.eksad.timesheet.reports;

import static org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE;

import com.eksad.timesheet.timesheets.Filter;
import com.mongodb.*;
import com.mongodb.client.*;
import com.mongodb.client.model.*;
import jakarta.annotation.PreDestroy;
import java.util.*;
import java.util.concurrent.TimeUnit;
import org.bson.Document;
import org.bson.conversions.Bson;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

@org.springframework.context.annotation.Lazy
@Repository
public class MongoReportRepository {
  private final MongoClient client;
  private final JdbcClient sql;

  public MongoReportRepository(JdbcClient sql, @Value("${APP_PASSWORD}") String password) {
    this.sql = sql;
    client =
        MongoClients.create(
            MongoClientSettings.builder()
                .applyConnectionString(
                    new ConnectionString("mongodb://mongodb:27017/?replicaSet=rs0"))
                .credential(
                    MongoCredential.createCredential("report", "timesheet", password.toCharArray()))
                .applyToClusterSettings(c -> c.serverSelectionTimeout(2, TimeUnit.SECONDS))
                .build());
  }

  @PreDestroy
  void close() {
    client.close();
  }

  public List<ReportRepository.Group> groups(Filter f) {
    var db = client.getDatabase("timesheet");
    var filters = new ArrayList<Bson>();
    if (f.user_id() != null) filters.add(Filters.eq("user_id", f.user_id()));
    if (f.project_id() != null) filters.add(Filters.eq("project_id", f.project_id()));
    if (f.date_from() != null) filters.add(Filters.gte("work_date", f.date_from().toString()));
    if (f.date_to() != null) filters.add(Filters.lte("work_date", f.date_to().toString()));
    try (var session = client.startSession()) {
      session.startTransaction(
          TransactionOptions.builder().readConcern(ReadConcern.SNAPSHOT).build());
      if (db.getCollection("checkpoints")
              .find(
                  session,
                  Filters.and(Filters.eq("_id", "timesheet_v1"), Filters.eq("ready", true)))
              .first()
          == null)
        throw new ResponseStatusException(SERVICE_UNAVAILABLE, "Projection initializing");
      var pipeline =
          List.of(
              Aggregates.match(filters.isEmpty() ? new Document() : Filters.and(filters)),
              Aggregates.group(
                  new Document("u", "$user_id").append("p", "$project_id"),
                  Accumulators.sum("minutes", "$duration_minutes"),
                  Accumulators.sum("entries", 1)),
              Aggregates.sort(Sorts.ascending("_id.u", "_id.p")),
              Aggregates.limit(ReportRepository.GROUP_LIMIT + 1));
      var rows =
          db.getCollection("timesheet_projection")
              .aggregate(session, pipeline)
              .maxTime(10, TimeUnit.SECONDS)
              .into(new ArrayList<>());
      session.commitTransaction();
      ReportRepository.checkSize(rows.size());
      if (rows.isEmpty()) return List.of();
      var users = names("select id,name from users where id in (:ids)", rows, "u");
      var projects = names("select id,name from projects where id in (:ids)", rows, "p");
      return rows.stream()
          .map(
              row -> {
                long uid = groupId(row, "u"), pid = groupId(row, "p");
                return new ReportRepository.Group(
                    uid,
                    users.get(uid),
                    pid,
                    projects.get(pid),
                    row.get("entries", Number.class).longValue(),
                    row.get("minutes", Number.class).longValue());
              })
          .toList();
    } catch (MongoException e) {
      throw new ResponseStatusException(SERVICE_UNAVAILABLE, "Projection unavailable");
    }
  }

  private static long groupId(Document row, String key) {
    return row.get("_id", Document.class).get(key, Number.class).longValue();
  }

  private Map<Long, String> names(String query, List<Document> groups, String key) {
    var ids = groups.stream().map(row -> groupId(row, key)).distinct().toList();
    return sql.sql(query)
        .param("ids", ids)
        .query(
            rs -> {
              var result = new HashMap<Long, String>();
              while (rs.next()) result.put(rs.getLong(1), rs.getString(2));
              return result;
            });
  }
}
