# Multi-stage build — build va runtime image'larini ajratamiz
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Avval pom.xml — dependency cache uchun
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Endi source kod
COPY src ./src
RUN mvn clean package -DskipTests -B

# Runtime image — kichikroq
FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
