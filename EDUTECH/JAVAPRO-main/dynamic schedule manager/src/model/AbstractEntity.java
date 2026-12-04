package model;

import java.time.LocalDateTime;

/**
 * AbstractEntity serves as the base class for all domain models in EDUTECH.
 * Demonstrates Abstraction and Inheritance as per Java Review II requirements.
 */
public abstract class AbstractEntity {

    private final LocalDateTime createdAt;

    public AbstractEntity() {
        this.createdAt = LocalDateTime.now();
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    /**
     * Abstract method to be overridden by subclasses to display entity summary.
     */
    public abstract String getSummary();
}
