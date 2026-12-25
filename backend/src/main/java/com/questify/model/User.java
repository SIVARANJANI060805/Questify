package com.questify.model;
import jakarta.persistence.*;

@Entity
public class User {
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String username;
    private int xp = 0;
    private int level = 1;

    // Getters and Setters
    public void addXp(int amount) {
        this.xp += amount;
        this.level = (this.xp / 100) + 1; // Level up every 100 XP
    }
    public int getXp() { return xp; }
    public int getLevel() { return level; }
}