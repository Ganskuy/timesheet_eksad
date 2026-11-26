package com.eksad.timesheet.security;

import com.eksad.timesheet.users.Accounts;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.*;
import org.slf4j.MDC;
import org.springframework.context.annotation.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
public class Security {
  @Bean
  BCryptPasswordEncoder encoder() {
    return new BCryptPasswordEncoder(12);
  }

  @Bean
  SecurityFilterChain rules(HttpSecurity http, Accounts accounts) throws Exception {
    return http.requestCache(c -> c.disable())
        .logout(c -> c.disable())
        .exceptionHandling(
            c ->
                c.authenticationEntryPoint((q, r, e) -> error(r, 401))
                    .accessDeniedHandler(
                        (q, r, e) -> {
                          if (e instanceof CsrfException) {
                            error(
                                r,
                                403,
                                "Missing or invalid CSRF token. GET /api/auth/csrf and send"
                                    + " X-CSRF-TOKEN with the matching session cookie.");
                          } else {
                            error(r, 403);
                          }
                        }))
        .authorizeHttpRequests(
            c ->
                c.requestMatchers(
                        "/api/auth/login",
                        "/api/auth/csrf",
                        "/actuator/**",
                        "/v3/api-docs/**",
                        "/v3/api-docs.yaml",
                        "/swagger-ui/**",
                        "/swagger-ui.html",
                        "/error")
                    .permitAll()
                    .anyRequest()
                    .authenticated())
        .addFilterBefore(
            new OncePerRequestFilter() {
              protected void doFilterInternal(
                  HttpServletRequest q, HttpServletResponse r, FilterChain chain)
                  throws IOException, ServletException {
                String incoming = q.getHeader("X-Request-ID");
                String id =
                    incoming != null && incoming.matches("[a-f0-9]{32}")
                        ? incoming
                        : UUID.randomUUID().toString();
                r.setHeader("X-Request-ID", id);
                try (var ignored = MDC.putCloseable("correlationId", id)) {
                  var session = q.getSession(false);
                  if (session != null && session.getAttribute("uid") instanceof Long uid) {
                    var user =
                        accounts
                            .get(uid)
                            .filter(Accounts.User::active)
                            .filter(
                                u ->
                                    Objects.equals(
                                        u.sessionVersion(), session.getAttribute("version")));
                    if (user.isEmpty()) {
                      session.invalidate();
                      error(r, 401);
                      return;
                    }
                    var u = user.get();
                    SecurityContextHolder.getContext()
                        .setAuthentication(
                            new UsernamePasswordAuthenticationToken(
                                u, null, List.of(new SimpleGrantedAuthority("ROLE_" + u.role()))));
                  }
                  chain.doFilter(q, r);
                }
              }
            },
            AnonymousAuthenticationFilter.class)
        .build();
  }

  static void error(HttpServletResponse r, int status) throws IOException {
    error(r, status, status == 401 ? "Sign in required" : "Access denied");
  }

  private static void error(HttpServletResponse r, int status, String detail) throws IOException {
    r.setStatus(status);
    r.setContentType("application/problem+json");
    r.getWriter().write("{\"status\":" + status + ",\"detail\":\"" + detail + "\"}");
  }
}
