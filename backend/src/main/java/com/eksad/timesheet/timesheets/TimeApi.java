package com.eksad.timesheet.timesheets;

import com.eksad.timesheet.users.Accounts.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/timesheets")
public class TimeApi {
  private final TimeService service;

  public TimeApi(TimeService service) {
    this.service = service;
  }

  @GetMapping
  public List<Entries.Entry> list(
      @AuthenticationPrincipal User u,
      @org.springdoc.core.annotations.ParameterObject @ModelAttribute Filter filter,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "25") @Min(1) @Max(100) int size) {
    return service.list(u, filter, page, size);
  }

  @GetMapping("/{id}")
  public Entries.Entry detail(@AuthenticationPrincipal User u, @PathVariable long id) {
    return service.read(u, id, false);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Entries.Entry create(
      @AuthenticationPrincipal User u, @Valid @RequestBody Entries.Input body) {
    return service.save(u, null, body);
  }

  @PutMapping("/{id}")
  public Entries.Entry update(
      @AuthenticationPrincipal User u,
      @PathVariable long id,
      @Valid @RequestBody Entries.Input body) {
    return service.save(u, id, body);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@AuthenticationPrincipal User u, @PathVariable long id) {
    service.delete(u, id);
  }
}
