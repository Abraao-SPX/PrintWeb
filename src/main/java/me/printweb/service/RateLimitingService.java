package me.printweb.service;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;

@Service
public class RateLimitingService {

    private static final Logger logger = LoggerFactory.getLogger(RateLimitingService.class);
    private static final int MAX_BUCKETS = 10000;
    private static final int TARGET_BUCKETS = 8000;

    private final Map<String, BucketEntry> buckets = new ConcurrentHashMap<>();
    private final AtomicBoolean isCleaning = new AtomicBoolean(false);

    public Bucket resolveBucket(String key, long capacity, Duration period) {
        BucketEntry entry = buckets.get(key);
        Instant now = Instant.now();
        if (entry != null) {
            entry.lastAccessed = now;
            return entry.bucket;
        }

        if (buckets.size() >= MAX_BUCKETS) {
            cleanupBuckets();
        }

        entry = buckets.computeIfAbsent(key, k -> {
            Bandwidth limit = Bandwidth.builder().capacity(capacity).refillIntervally(capacity, period).build();
            return new BucketEntry(Bucket.builder().addLimit(limit).build(), capacity, period, now);
        });
        entry.lastAccessed = now;
        return entry.bucket;
    }

    /**
     * Limpeza periódica agendada (a cada 15 minutos).
     * Remove com segurança entradas inativas/expiradas sem zerar o mapa e sem
     * redefinir limites de atacantes que estão com tokens consumidos.
     */
    @Scheduled(fixedRate = 900000) // 15 minutos
    public void cleanup() {
        cleanupBuckets();
    }

    /**
     * Executa a limpeza segura e evicção baseada em LRU e status dos tokens.
     * Substitui o destrutivo buckets.clear() por uma evicção inteligente que
     * preserva bloqueios ativos contra ataques de força bruta.
     */
    public void cleanupBuckets() {
        if (!isCleaning.compareAndSet(false, true)) {
            return; // Evita execuções concorrentes redundantes
        }

        try {
            Instant now = Instant.now();
            int removedExpired = 0;

            // 1. Remover entradas expiradas ou inativas cujo período de recarga já completou
            var iterator = buckets.entrySet().iterator();
            while (iterator.hasNext()) {
                var mapEntry = iterator.next();
                BucketEntry entry = mapEntry.getValue();

                // Segurança: Se os tokens estão cheios e não houve acesso no último período (mínimo 30 minutos),
                // ou se está sem acesso há mais de 24 horas (máximo período de refill de todo o sistema)
                Duration idleThreshold = entry.period.multipliedBy(2);
                if (idleThreshold.compareTo(Duration.ofMinutes(30)) < 0) {
                    idleThreshold = Duration.ofMinutes(30);
                }

                boolean isFullAndIdle = entry.isFull() && entry.lastAccessed.plus(idleThreshold).isBefore(now);
                boolean isExtremelyOld = entry.lastAccessed.plus(Duration.ofHours(24)).isBefore(now);

                if (isFullAndIdle || isExtremelyOld) {
                    iterator.remove();
                    removedExpired++;
                }
            }

            if (removedExpired > 0) {
                logger.debug("Rate limiting cleanup: {} entradas inativas/expiradas removidas. Restantes: {}",
                        removedExpired, buckets.size());
            }

            // 2. Proteção contra saturação de memória: Evicção defensiva em camadas sem zerar o mapa
            if (buckets.size() > MAX_BUCKETS) {
                int toEvict = buckets.size() - TARGET_BUCKETS;
                int evicted = evictLruCandidates(toEvict);
                logger.warn("Rate limiting: limite de {} buckets excedido. {} entradas evictadas com segurança via LRU (sem reset geral). Total atual: {}",
                        MAX_BUCKETS, evicted, buckets.size());
            }
        } finally {
            isCleaning.set(false);
        }
    }

    /**
     * Evicção segura em camadas priorizando entradas com tokens disponíveis
     * para preservar bloqueios ativos contra ataques de força bruta.
     */
    private int evictLruCandidates(int targetCount) {
        if (targetCount <= 0) return 0;
        int evicted = 0;

        // Fase 1: Evictar primeiro os buckets com cota cheia (sem penalidade ativa), ordenados por LRU (mais antigos)
        List<Map.Entry<String, BucketEntry>> fullEntries = buckets.entrySet().stream()
                .filter(e -> e.getValue().isFull())
                .sorted(Comparator.comparing(e -> e.getValue().lastAccessed))
                .toList();

        for (var entry : fullEntries) {
            if (evicted >= targetCount) break;
            if (buckets.remove(entry.getKey(), entry.getValue())) {
                evicted++;
            }
        }

        // Fase 2: Se ainda acima do alvo, evictar buckets com tokens parciais (> 0), ordenados por LRU
        if (evicted < targetCount) {
            List<Map.Entry<String, BucketEntry>> partialEntries = buckets.entrySet().stream()
                    .filter(e -> !e.getValue().isFull() && e.getValue().bucket.getAvailableTokens() > 0)
                    .sorted(Comparator.comparing(e -> e.getValue().lastAccessed))
                    .toList();

            for (var entry : partialEntries) {
                if (evicted >= targetCount) break;
                if (buckets.remove(entry.getKey(), entry.getValue())) {
                    evicted++;
                }
            }
        }

        // Fase 3: Em caso extremo de ataque massivo onde praticamente todos os buckets estão esgotados (0 tokens),
        // evictar os mais antigos para evitar OutOfMemoryError, mantendo os bloqueios mais recentes ativos
        if (evicted < targetCount && buckets.size() > MAX_BUCKETS) {
            List<Map.Entry<String, BucketEntry>> remainingEntries = buckets.entrySet().stream()
                    .sorted(Comparator.comparing(e -> e.getValue().lastAccessed))
                    .toList();

            for (var entry : remainingEntries) {
                if (evicted >= targetCount || buckets.size() <= TARGET_BUCKETS) break;
                if (buckets.remove(entry.getKey(), entry.getValue())) {
                    evicted++;
                }
            }
        }

        return evicted;
    }

    public int getBucketCount() {
        return buckets.size();
    }

    private static class BucketEntry {
        final Bucket bucket;
        final long capacity;
        final Duration period;
        volatile Instant lastAccessed;

        BucketEntry(Bucket bucket, long capacity, Duration period, Instant lastAccessed) {
            this.bucket = bucket;
            this.capacity = capacity;
            this.period = period;
            this.lastAccessed = lastAccessed;
        }

        boolean isFull() {
            return bucket.getAvailableTokens() >= capacity;
        }
    }
}
