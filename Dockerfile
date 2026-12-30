# Use a lightweight Java 21 runtime
FROM eclipse-temurin:21-jre-jammy

# Set application directory
WORKDIR /app

# Create a dedicated non-root user
RUN groupadd --system appgroup && \
    useradd --system --gid appgroup --home-dir /app \
    --shell /usr/sbin/nologin appuser

# Copy the packaged Spring Boot application
COPY --chown=appuser:appgroup target/employee-management-1.0.0.jar app.jar

# Run as non-root user
USER appuser

# Application port
EXPOSE 8085

# Start application
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
