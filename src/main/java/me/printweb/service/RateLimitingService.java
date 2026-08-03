package me.printweb.service;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RateLimitingService {

    private static final Logger logger = LoggerFactory.getLogger(RateLimitingService.class);
    private static final int MAX_BUCKETS = 10000;

    private final Map<String, BucketEntry> buckets = new ConcurrentHashMap<>();

    public Bucket resolveBucket(String key, long capacity, Duration period) {
        BucketEntry entry = buckets.computeIfAbsent(key, k -> {
            Bandwidth limit = Bandwidth.builder().capacity(capacity).refillIntervally(capacity, period).build();
            return new BucketEntry(Bucket.builder().addLimit(limit).build(), Instant.now());
        });
        entry.lastAccessed = Instant.now();
        return entry.bucket;
    }

    /**
     * Limpeza periódica de buckets inativos (a cada 30 minutos).
     * Remove entradas que não foram acessadas há mais de 2 horas
     * ou quando o número de entradas excede o limite máximo.
     */
    @Scheduled(fixedRate = 1800000) // 30 minutos
    public void cleanup() {
        Instant cutoff = Instant.now().minus(Duration.ofHours(2));
        int removed = 0;
        var iterator = buckets.entrySet().iterator();
        while (iterator.hasNext()) {
            var entry = iterator.next();
            if (entry.getValue().lastAccessed.isBefore(cutoff)) {
                iterator.remove();
                removed++;
            }
        }
        if (removed > 0) {
            logger.debug("Rate limiting cleanup: {} entradas removidas, {} restantes", removed, buckets.size());
        }
        // Proteção adicional contra crescimento excessivo
        if (buckets.size() > MAX_BUCKETS) {
            logger.warn("Rate limiting: número de buckets ({}) excede o limite. Limpando todos.", buckets.size());
            buckets.clear();
        }
    }

    private static class BucketEntry {
        final Bucket bucket;
        volatile Instant lastAccessed;

        BucketEntry(Bucket bucket, Instant lastAccessed) {
            this.bucket = bucket;
            this.lastAccessed = lastAccessed;
        }
    }
}
