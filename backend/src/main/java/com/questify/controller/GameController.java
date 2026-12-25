package com.questify.controller;
import com.questify.model.*;
import com.questify.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.lang.NonNull;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class GameController {
    
    @Autowired private QuestRepository questRepo;
    @Autowired private UserRepository userRepo;

    @GetMapping("/quests")
    public List<Quest> getQuests() {
        return questRepo.findAll();
    }
    @PostMapping("/quests")
    public Quest createQuest(@RequestBody Quest quest) {
        quest.setCompleted(false);
        return questRepo.save(quest);
    }
    @PostMapping("/quests/{id}/complete")
    public User completeQuest(@PathVariable @NonNull Long id, @RequestParam @NonNull Long userId) {
        Quest quest = questRepo.findById(id).orElseThrow();
        User user = userRepo.findById(userId).orElseThrow();
        
        if (!quest.isCompleted()) {
            quest.setCompleted(true);
            user.addXp(quest.getXpReward());
            questRepo.save(quest);
            return userRepo.save(user);
        }
        return user;
    }
}