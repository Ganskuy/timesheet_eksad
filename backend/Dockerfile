FROM eclipse-temurin:21-jdk AS build
WORKDIR /build
COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src src
RUN --mount=type=cache,id=eksad-maven,target=/root/.m2 ./mvnw -B -q package -DskipTests
FROM build AS unit
RUN --mount=type=cache,id=eksad-maven,target=/root/.m2 ./mvnw -B test
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /build/target/timesheet-1.0.0.jar app.jar
USER 10001
ENTRYPOINT ["java","-XX:MaxRAMPercentage=65","-jar","app.jar"]
