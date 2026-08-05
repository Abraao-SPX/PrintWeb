package me.printweb.controller;

import jakarta.validation.Valid;
import me.printweb.dto.FlashcardRequest;
import me.printweb.dto.FlashcardReviewRequest;
import me.printweb.model.Flashcard;
import me.printweb.model.User;
import me.printweb.repository.FlashcardRepository;
import me.printweb.repository.UserRepository;
import me.printweb.service.FlashcardService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/flashcards")
public class FlashcardController {

    private final FlashcardRepository flashcardRepository;
    private final UserRepository userRepository;
    private final FlashcardService flashcardService;

    public FlashcardController(FlashcardRepository flashcardRepository, UserRepository userRepository, FlashcardService flashcardService) {
        this.flashcardRepository = flashcardRepository;
        this.userRepository = userRepository;
        this.flashcardService = flashcardService;
    }

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            return userRepository.findByEmail(auth.getName()).orElse(null);
        }
        return null;
    }

    @GetMapping
    public ResponseEntity<?> getAllFlashcards(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size
    ) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));
        
        Pageable pageable = PageRequest.of(page, size);
        Page<Flashcard> cards = flashcardRepository.findByUserIdOrderByNextReviewAsc(user.getId(), pageable);
        return ResponseEntity.ok(cards);
    }

    @GetMapping("/due")
    public ResponseEntity<?> getDueFlashcards(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size
    ) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));
        
        Pageable pageable = PageRequest.of(page, size);
        Page<Flashcard> dueCards = flashcardRepository.findDueFlashcards(user.getId(), LocalDateTime.now(), pageable);
        return ResponseEntity.ok(dueCards);
    }

    @PostMapping
    public ResponseEntity<?> createFlashcard(@Valid @RequestBody FlashcardRequest request) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        Flashcard card = flashcardService.createFlashcard(user.getId(), request);
        return ResponseEntity.ok(card);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateFlashcard(@PathVariable Long id, @Valid @RequestBody FlashcardRequest request) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        try {
            Flashcard updatedCard = flashcardService.updateFlashcard(user.getId(), id, request);
            return ResponseEntity.ok(updatedCard);
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{id}/review")
    public ResponseEntity<?> reviewFlashcard(@PathVariable Long id, @Valid @RequestBody FlashcardReviewRequest request) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        try {
            Flashcard card = flashcardService.reviewFlashcard(user.getId(), id, request);
            return ResponseEntity.ok(card);
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFlashcard(@PathVariable Long id) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        try {
            flashcardService.deleteFlashcard(user.getId(), id);
            return ResponseEntity.ok(Map.of("message", "Cartão excluído com sucesso."));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        }
    }
}
