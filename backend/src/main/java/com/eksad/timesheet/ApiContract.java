package com.eksad.timesheet;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.*;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.*;

@Configuration
class ApiContract {
  @Bean
  OpenAPI contract() {
    return new OpenAPI()
        .info(new Info().title("EKSAD Timesheet").version("1.0"))
        .addServersItem(new Server().url("/"))
        .components(
            new Components()
                .addSecuritySchemes(
                    "session",
                    new SecurityScheme()
                        .type(SecurityScheme.Type.APIKEY)
                        .in(SecurityScheme.In.COOKIE)
                        .name("SESSION")))
        .addSecurityItem(new SecurityRequirement().addList("session"));
  }
}
