package me.printweb.controller;

import jakarta.validation.Valid;
import me.printweb.dto.TagRequest;
import me.printweb.model.Tag;
import me.printweb.model.User;
import me.printweb.repository.TagRepository;
import me.printweb.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/tags")
public class TagController {

    private final TagRepository tagRepository;
    private final UserRepository userRepository;

    public TagController(TagRepository tagRepository, UserRepository userRepository) {
        this.tagRepository = tagRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            return userRepository.findByEmail(auth.getName()).orElse(null);
        }
        return null;
    }

    @GetMapping
    public ResponseEntity<?> getTags() {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));
        
        List<Tag> tags = tagRepository.findByUserId(user.getId());
        return ResponseEntity.ok(tags);
    }

    @PostMapping
    public ResponseEntity<?> createTag(@Valid @RequestBody TagRequest request) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        Tag tag = new Tag(request.getName(), request.getColor(), user);
        tagRepository.save(tag);

        return ResponseEntity.ok(tag);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTag(@PathVariable Long id, @Valid @RequestBody TagRequest request) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        Optional<Tag> optionalTag = tagRepository.findByIdAndUserId(id, user.getId());
        if (optionalTag.isEmpty()) return ResponseEntity.status(404).body(Map.of("error", "Tag não encontrada."));

        Tag tag = optionalTag.get();
        tag.setName(request.getName());
        if (request.getColor() != null) tag.setColor(request.getColor());
        
        tagRepository.save(tag);
        return ResponseEntity.ok(tag);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTag(@PathVariable Long id) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        Optional<Tag> optionalTag = tagRepository.findByIdAndUserId(id, user.getId());
        if (optionalTag.isEmpty()) return ResponseEntity.status(404).body(Map.of("error", "Tag não encontrada."));

        tagRepository.delete(optionalTag.get());
        return ResponseEntity.ok(Map.of("message", "Tag excluída com sucesso."));
    }
}
