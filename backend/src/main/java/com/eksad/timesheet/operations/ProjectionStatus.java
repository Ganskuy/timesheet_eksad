package com.eksad.timesheet.operations;

import static org.springframework.http.HttpStatus.FORBIDDEN;

import com.eksad.timesheet.users.Accounts.User;
import java.net.*;
import java.net.http.*;
import java.time.Duration;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProjectionStatus {
  public record Status(boolean ready) {}

  private final HttpClient client =
      HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build();

  public Status status(User user) {
    if (!user.admin())
      throw new ResponseStatusException(FORBIDDEN, "Administrator access required");
    try {
      var req =
          HttpRequest.newBuilder(URI.create("http://cdc-worker:9101/ready"))
              .timeout(Duration.ofSeconds(2))
              .GET()
              .build();
      return new Status(
          client.send(req, HttpResponse.BodyHandlers.discarding()).statusCode() == 200);
    } catch (java.io.IOException e) {
      return new Status(false);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return new Status(false);
    }
  }
}
