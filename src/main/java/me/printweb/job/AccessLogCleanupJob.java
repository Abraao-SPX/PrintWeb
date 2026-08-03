package me.printweb.job;

import me.printweb.repository.AccessLogRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

@Component
public class AccessLogCleanupJob {

    private final AccessLogRepository accessLogRepository;

    public AccessLogCleanupJob(AccessLogRepository accessLogRepository) {
        this.accessLogRepository = accessLogRepository;
    }

    // Roda todos os dias as 03:00 da manha
    @Scheduled(cron = "0 0 3 * * ?")
    public void cleanupOldLogs() {
        // Marco Civil estipula 6 meses de retenção mínima.
        // Vamos apagar tudo que for mais antigo que 6 meses.
        LocalDateTime sixMonthsAgo = LocalDateTime.now().minusMonths(6);
        accessLogRepository.deleteOlderThan(sixMonthsAgo);
        System.out.println("Limpando logs de acesso mais antigos que " + sixMonthsAgo);
    }
}
