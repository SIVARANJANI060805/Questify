package com.questify.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Entity
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username = "ExplorerOne";
    private String title = "Novice Hunter";
    private String avatarUrl = "/images/avatar-hero.png";

    private int xp = 0;
    private int level = 1;

    // Streak tracking
    private int currentStreak = 0;
    private int longestStreak = 0;
    private LocalDate lastCompletedDate;

    // Achievement badges stored as comma-separated IDs (e.g., "FIRST_QUEST,STREAK_3")
    private String unlockedBadges = "";

    public void addXp(int amount) {
        this.xp += amount;
        this.level = (this.xp / 100) + 1;
    }

    public void updateStreak(LocalDate today) {
        if (lastCompletedDate == null) {
            currentStreak = 1;
        } else if (lastCompletedDate.equals(today)) {
            // Already completed a quest today; keep current streak
            return;
        } else if (lastCompletedDate.equals(today.minusDays(1))) {
            currentStreak += 1;
        } else {
            // Missed a day; reset streak
            currentStreak = 1;
        }
        lastCompletedDate = today;
        if (currentStreak > longestStreak) {
            longestStreak = currentStreak;
        }
    }

    public void unlockBadge(String badgeCode) {
        List<String> badges = getBadgeList();
        if (!badges.contains(badgeCode)) {
            badges.add(badgeCode);
            this.unlockedBadges = String.join(",", badges);
        }
    }

    @Transient
    public List<String> getBadgeList() {
        if (unlockedBadges == null || unlockedBadges.isBlank()) {
            return new ArrayList<>();
        }
        return new ArrayList<>(Arrays.asList(unlockedBadges.split(",")));
    }

    // Getters and Setters
    public Long getId() { return id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    public int getXp() { return xp; }
    public int getLevel() { return level; }
    public int getCurrentStreak() { return currentStreak; }
    public int getLongestStreak() { return longestStreak; }
    public LocalDate getLastCompletedDate() { return lastCompletedDate; }
    public String getUnlockedBadges() { return unlockedBadges; }
    public void setUnlockedBadges(String unlockedBadges) { this.unlockedBadges = unlockedBadges; }
}