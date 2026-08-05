package me.printweb.controller;

import jakarta.validation.Valid;
import me.printweb.dto.FolderRequest;
import me.printweb.model.Folder;
import me.printweb.model.User;
import me.printweb.repository.FolderRepository;
import me.printweb.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/folders")
public class FolderController {

    private final FolderRepository folderRepository;
    private final UserRepository userRepository;

    public FolderController(FolderRepository folderRepository, UserRepository userRepository) {
        this.folderRepository = folderRepository;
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
    public ResponseEntity<?> getFolders() {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));
        
        List<Folder> folders = folderRepository.findByUserId(user.getId());
        return ResponseEntity.ok(folders);
    }

    @PostMapping
    public ResponseEntity<?> createFolder(@Valid @RequestBody FolderRequest request) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        Folder folder = new Folder(request.getName(), request.getColor(), user);
        folderRepository.save(folder);

        return ResponseEntity.ok(folder);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateFolder(@PathVariable Long id, @Valid @RequestBody FolderRequest request) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        Optional<Folder> optionalFolder = folderRepository.findByIdAndUserId(id, user.getId());
        if (optionalFolder.isEmpty()) return ResponseEntity.status(404).body(Map.of("error", "Pasta não encontrada."));

        Folder folder = optionalFolder.get();
        folder.setName(request.getName());
        if (request.getColor() != null) folder.setColor(request.getColor());
        
        folderRepository.save(folder);
        return ResponseEntity.ok(folder);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFolder(@PathVariable Long id) {
        User user = getAuthenticatedUser();
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Não autorizado."));

        Optional<Folder> optionalFolder = folderRepository.findByIdAndUserId(id, user.getId());
        if (optionalFolder.isEmpty()) return ResponseEntity.status(404).body(Map.of("error", "Pasta não encontrada."));

        folderRepository.delete(optionalFolder.get());
        return ResponseEntity.ok(Map.of("message", "Pasta excluída com sucesso."));
    }
}
