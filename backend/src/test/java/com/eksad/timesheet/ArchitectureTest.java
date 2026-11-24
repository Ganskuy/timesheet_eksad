package com.eksad.timesheet;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Test;

class ArchitectureTest {
  @Test
  void controllersDoNotAccessPersistence() {
    var classes = new ClassFileImporter().importPackages("com.eksad.timesheet");
    noClasses()
        .that()
        .areAnnotatedWith(org.springframework.web.bind.annotation.RestController.class)
        .should()
        .dependOnClassesThat()
        .resideInAnyPackage(
            "java.sql..", "org.springframework.jdbc..", "jakarta.persistence..", "com.mongodb..")
        .check(classes);
  }
}
