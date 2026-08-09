-- ==============================================================================
-- SCRIPT DE MIGRAÇÃO PARA PRODUÇÃO
-- ATENÇÃO: Rode este script no seu banco MySQL ANTES de subir o novo código Java!
-- ==============================================================================

-- 1. Cria as novas tabelas
CREATE TABLE IF NOT EXISTS user_ai_metrics (
    user_id BIGINT PRIMARY KEY,
    ai_usage_count INT NOT NULL DEFAULT 0,
    last_ai_usage_date DATE NULL,
    CONSTRAINT fk_user_metrics FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_subscriptions (
    user_id BIGINT PRIMARY KEY,
    is_premium BOOLEAN NOT NULL DEFAULT FALSE,
    mp_subscription_id VARCHAR(100) NULL,
    mp_payer_id VARCHAR(100) NULL,
    subscription_expires_at DATETIME NULL,
    CONSTRAINT fk_user_subs FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 2. Copia os dados existentes da tabela users para as novas tabelas
INSERT IGNORE INTO user_ai_metrics (user_id, ai_usage_count, last_ai_usage_date)
SELECT id, IFNULL(ai_usage_count, 0), last_ai_usage_date FROM users;

INSERT IGNORE INTO user_subscriptions (user_id, is_premium, mp_subscription_id, mp_payer_id, subscription_expires_at)
SELECT id, IFNULL(is_premium, 0), mp_subscription_id, mp_payer_id, subscription_expires_at FROM users;

-- 3. (OPCIONAL) Remove as colunas velhas da tabela users. 
-- Recomendamos manter por um tempo por segurança e apagar apenas depois que validar que tudo funciona.
-- ALTER TABLE users 
--  DROP COLUMN ai_usage_count, 
--  DROP COLUMN last_ai_usage_date, 
--  DROP COLUMN is_premium, 
--  DROP COLUMN mp_subscription_id, 
--  DROP COLUMN mp_payer_id, 
--  DROP COLUMN subscription_expires_at;

-- 4. Adiciona as restrições que faltavam nas outras tabelas
ALTER TABLE folders ADD CONSTRAINT uq_folder_user_name UNIQUE (user_id, name);
ALTER TABLE tags ADD CONSTRAINT uq_tag_user_name UNIQUE (user_id, name);
