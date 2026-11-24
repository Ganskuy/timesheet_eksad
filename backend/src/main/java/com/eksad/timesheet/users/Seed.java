package com.eksad.timesheet.users;

import org.springframework.boot.*;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class Seed implements ApplicationRunner {
  private final Environment env;
  private final Accounts accounts;
  private final BCryptPasswordEncoder encoder;

  public Seed(Environment env, Accounts accounts, BCryptPasswordEncoder encoder) {
    this.env = env;
    this.accounts = accounts;
    this.encoder = encoder;
  }

  @Transactional
  public void run(ApplicationArguments args) {
    for (String role : new String[] {"ADMIN", "USER"}) {
      var email = env.getRequiredProperty(role + "_EMAIL");
      if (accounts.credential(email).isEmpty())
        accounts.create(
            "Demo " + role.toLowerCase(),
            email,
            encoder.encode(env.getRequiredProperty(role + "_PASSWORD")),
            role);
    }
  }
}
