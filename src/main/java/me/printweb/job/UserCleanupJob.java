package me.printweb.job;

import me.printweb.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class UserCleanupJob {

    private static final Logger log = LoggerFactory.getLogger(UserCleanupJob.class);

    private final UserRepository userRepository;

    public UserCleanupJob(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Roda todos os dias às 03:00 da manhã
    @Scheduled(cron = "0 0 3 * * ?")
    public void anonymizeDeletedUsers() {
        log.info("[JOB] Iniciando limpeza de usuários deletados...");
        
        // Pega a data de 7 dias atrás
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(7);
        
        try {
            int updatedCount = userRepository.anonymizeDeletedUsers(cutoffDate);
            log.info("[JOB] Limpeza concluída. {} usuários anonimizados (LGPD).", updatedCount);
        } catch (Exception e) {
            log.error("[JOB] Erro ao anonimizar usuários: ", e);
        }
    }
}
