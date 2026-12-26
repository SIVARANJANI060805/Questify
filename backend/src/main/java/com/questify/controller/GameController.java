package com.questify.controller;

import com.questify.model.Quest;
import com.questify.model.User;
import com.questify.repository.QuestRepository;
import com.questify.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class GameController {

    @Autowired
    private QuestRepository questRepo;

    @Autowired
    private UserRepository userRepo;

    // Fetch user profile
    @GetMapping("/users/{id}")
    public User getUser(@PathVariable @NonNull Long id) {
        return userRepo.findById(id).orElseThrow();
    }

    // Update customizable profile & avatar
    @PutMapping("/users/{id}/profile")
    public User updateProfile(@PathVariable @NonNull Long id, @RequestBody Map<String, String> payload) {
        User user = userRepo.findById(id).orElseThrow();
        if (payload.containsKey("username") && !payload.get("username").isBlank()) {
            user.setUsername(payload.get("username").trim());
        }
        if (payload.containsKey("title") && !payload.get("title").isBlank()) {
            user.setTitle(payload.get("title").trim());
        }
        if (payload.containsKey("avatarUrl") && !payload.get("avatarUrl").isBlank()) {
            user.setAvatarUrl(payload.get("avatarUrl").trim());
        }
        return userRepo.save(Objects.requireNonNull(user));
    }

    // Fetch all quests & auto-reset completed daily missions on a new day
    @GetMapping("/quests")
    public List<Quest> getQuests() {
        List<Quest> quests = questRepo.findAll();
        LocalDate today = LocalDate.now();
        for (Quest q : quests) {
            if (q.isDailyMission() && q.isCompleted()
                    && (q.getLastCompletedDate() == null || !q.getLastCompletedDate().equals(today))) {
                q.setCompleted(false);
                questRepo.save(q);
            }
        }
        return quests;
    }

    // Create a custom quest or daily mission
    @PostMapping("/quests")
    public Quest createQuest(@RequestBody Quest quest) {
        quest.setCompleted(false);
        return questRepo.save(quest);
    }

    // Complete quest, update streak, award XP, and unlock badges
    @PostMapping("/quests/{id}/complete")
    public User completeQuest(@PathVariable @NonNull Long id, @RequestParam @NonNull Long userId) {
        Quest quest = questRepo.findById(id).orElseThrow();
        User user = userRepo.findById(userId).orElseThrow();
        LocalDate today = LocalDate.now();

        if (!quest.isCompleted()) {
            quest.setCompleted(true);
            quest.setLastCompletedDate(today);
            questRepo.save(quest);

            user.addXp(quest.getXpReward());
            user.updateStreak(today);

            // Check & unlock achievement badges
            long completedCount = questRepo.findAll().stream().filter(q -> q != null && q.isCompleted()).count();
            if (completedCount >= 1) user.unlockBadge("FIRST_QUEST");
            if (completedCount >= 5) user.unlockBadge("QUEST_HUNTER");
            if (user.getCurrentStreak() >= 3) user.unlockBadge("STREAK_3");
            if (user.getCurrentStreak() >= 7) user.unlockBadge("STREAK_7");
            if (user.getLevel() >= 5) user.unlockBadge("LEVEL_5");

            return userRepo.save(user);
        }
        return user;
    }
}