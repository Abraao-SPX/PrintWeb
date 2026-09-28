package me.printweb.service;

import io.github.bucket4j.Bucket;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;

public class RateLimitingServiceTest {

    private RateLimitingService rateLimitingService;

    @BeforeEach
    void setUp() {
        rateLimitingService = new RateLimitingService();
    }

    @Test
    void testResolveBucketCreatesAndTracksTokens() {
        String key = "test:ip:1";
        Bucket bucket = rateLimitingService.resolveBucket(key, 5, Duration.ofMinutes(15));
        assertNotNull(bucket);

        // Deve consumir 5 tokens com sucesso
        for (int i = 0; i < 5; i++) {
            assertTrue(bucket.tryConsume(1), "Deveria consumir o token " + (i + 1));
        }

        // 6ª tentativa deve falhar pois capacidade é 5
        assertFalse(bucket.tryConsume(1), "6ª tentativa deveria falhar por rate limit");

        // Resolver novamente a mesma chave deve retornar o mesmo bucket esgotado
        Bucket sameBucket = rateLimitingService.resolveBucket(key, 5, Duration.ofMinutes(15));
        assertFalse(sameBucket.tryConsume(1), "Bucket existente não deve recuperar tokens instantaneamente");
    }

    @Test
    void testCleanupBucketsDoesNotClearActiveBlocks() {
        // Bloquear uma chave (0 tokens restantes)
        String blockedKey = "blocked:attacker:1";
        Bucket blockedBucket = rateLimitingService.resolveBucket(blockedKey, 3, Duration.ofMinutes(15));
        assertTrue(blockedBucket.tryConsume(3));
        assertFalse(blockedBucket.tryConsume(1));

        // Criar uma chave cheia (nenhum token consumido)
        String idleKey = "idle:user:1";
        rateLimitingService.resolveBucket(idleKey, 5, Duration.ofMinutes(15));

        // Executar limpeza
        rateLimitingService.cleanupBuckets();

        // O bucket bloqueado DEVE permanecer bloqueado
        Bucket bucketAfterCleanup = rateLimitingService.resolveBucket(blockedKey, 3, Duration.ofMinutes(15));
        assertFalse(bucketAfterCleanup.tryConsume(1), "Limpeza não pode zerar e desbloquear atacante ativo");
    }

    @Test
    void testBucketCount() {
        assertEquals(0, rateLimitingService.getBucketCount());
        rateLimitingService.resolveBucket("user:1", 5, Duration.ofMinutes(15));
        rateLimitingService.resolveBucket("user:2", 5, Duration.ofMinutes(15));
        assertEquals(2, rateLimitingService.getBucketCount());
    }
}
