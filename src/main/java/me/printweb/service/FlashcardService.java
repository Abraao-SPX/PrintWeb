package me.printweb.service;

import me.printweb.dto.FlashcardRequest;
import me.printweb.dto.FlashcardReviewRequest;
import me.printweb.model.Flashcard;
import me.printweb.model.PdfHistory;
import me.printweb.model.User;
import me.printweb.repository.FlashcardRepository;
import me.printweb.repository.PdfHistoryRepository;
import me.printweb.repository.UserRepository;
import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class FlashcardService {

    private final FlashcardRepository flashcardRepository;
    private final PdfHistoryRepository pdfHistoryRepository;
    private final UserRepository userRepository;

    public FlashcardService(FlashcardRepository flashcardRepository, PdfHistoryRepository pdfHistoryRepository, UserRepository userRepository) {
        this.flashcardRepository = flashcardRepository;
        this.pdfHistoryRepository = pdfHistoryRepository;
        this.userRepository = userRepository;
    }

    public Flashcard createFlashcard(Long userId, FlashcardRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Usuário não encontrado"));

        PdfHistory pdf = null;
        if (request.getPdfHistoryId() != null) {
            pdf = pdfHistoryRepository.findByIdAndUserId(request.getPdfHistoryId(), userId)
                    .orElse(null);
        }

        // Sanitização contra ataques XSS
        String safeFront = Jsoup.clean(request.getFront(), Safelist.relaxed());
        String safeBack = Jsoup.clean(request.getBack(), Safelist.relaxed());

        Flashcard card = new Flashcard(safeFront, safeBack, user, pdf);
        return flashcardRepository.save(card);
    }

    public Flashcard updateFlashcard(Long userId, Long flashcardId, FlashcardRequest request) {
        Flashcard card = flashcardRepository.findByIdAndUserId(flashcardId, userId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Cartão não encontrado"));

        if (request.getFront() != null && !request.getFront().isBlank()) {
            card.setFront(Jsoup.clean(request.getFront(), Safelist.relaxed()));
        }
        if (request.getBack() != null && !request.getBack().isBlank()) {
            card.setBack(Jsoup.clean(request.getBack(), Safelist.relaxed()));
        }

        return flashcardRepository.save(card);
    }

    public void deleteFlashcard(Long userId, Long flashcardId) {
        Flashcard card = flashcardRepository.findByIdAndUserId(flashcardId, userId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Cartão não encontrado"));
        flashcardRepository.delete(card);
    }

    public Flashcard reviewFlashcard(Long userId, Long flashcardId, FlashcardReviewRequest request) {
        Flashcard card = flashcardRepository.findByIdAndUserId(flashcardId, userId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Cartão não encontrado"));

        int quality = request.getQuality();

        // Algoritmo SuperMemo-2 Simplificado
        if (quality >= 3) {
            if (card.getRepetitions() == 0) {
                card.setIntervalDays(1);
            } else if (card.getRepetitions() == 1) {
                card.setIntervalDays(6);
            } else {
                card.setIntervalDays(Math.round(card.getIntervalDays() * card.getEaseFactor()));
            }
            card.setRepetitions(card.getRepetitions() + 1);
        } else {
            card.setRepetitions(0);
            card.setIntervalDays(1);
        }

        float newEase = card.getEaseFactor() + (0.1f - (5 - quality) * (0.08f + (5 - quality) * 0.02f));
        card.setEaseFactor(Math.max(1.3f, newEase));

        card.setNextReview(LocalDateTime.now().plusDays(card.getIntervalDays()));

        return flashcardRepository.save(card);
    }
}
