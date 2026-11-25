# Política de Segurança (Security Policy)

## Versões Suportadas

As atualizações e correções de segurança são aplicadas continuamente na branch principal do projeto:

| Versão / Branch | Suporte |
| --------------- | ------- |
| `main`          | ✅ Suportada |
| Outras branches | ❌ Sem suporte |

---

## Como Reportar uma Vulnerabilidade (Divulgação Responsável)

Se você descobrir uma vulnerabilidade de segurança no **PrintWeb**, **não abra uma issue pública**. Reporte de forma privada pelos canais abaixo:

1. **GitHub Security Advisories:** utilize a aba **Security → Advisories → Report a vulnerability** diretamente neste repositório.
2. **E-mail:** envie um relato detalhado para **`privacidade@printweb.me`**.

### O que incluir no reporte
- Descrição clara da vulnerabilidade e do impacto potencial.
- Passos reproduzíveis, payloads ou prova de conceito (PoC) mínima.
- Endpoint, componente ou arquivo afetado.

Comprometemo-nos a confirmar o recebimento em tempo hábil, investigar o problema e coordenar a correção antes de qualquer divulgação pública.

---

## O Que Não Fazer

Para manter a integridade do serviço e dos dados de usuários:
- **Não** execute testes automatizados, fuzzing agressivo, varreduras de carga (DoS/DDoS) ou exploração destrutiva contra ambientes de produção.
- **Não** acesse, modifique ou exfiltre dados de contas de terceiros.
- **Não** publique detalhes da falha antes que uma correção seja disponibilizada.

---

## Recomendações de Segurança para Self-Hosting

Ao implantar o PrintWeb em ambiente próprio ou de produção, siga obrigatoriamente estas práticas:

1. **`JWT_SECRET` forte e exclusivo:** gere uma chave aleatória criptograficamente segura com no mínimo 256 bits (32+ bytes). Nunca reutilize chaves de exemplo.
2. **`DB_SSL_MODE=REQUIRED` (ou superior):** habilite TLS na conexão com o MySQL em produção (utilize `DISABLED` apenas em redes locais isoladas ou desenvolvimento).
3. **`MERCADO_PAGO_WEBHOOK_SECRET`:** configure e rotacione o segredo de assinatura do webhook do Mercado Pago para validar a autenticidade das notificações de pagamento.
4. **`MANAGEMENT_ENDPOINT_HEALTH_SHOW_DETAILS=never`:** mantenha os detalhes internos do Spring Boot Actuator ocultos em produção para evitar vazamento de metadados de infraestrutura.
5. **CORS restrito (`CORS_ALLOWED_ORIGINS`):** defina explicitamente apenas os domínios autorizados do frontend, evitando curingas (`*`).
6. **Segredos fora do Git:** mantenha arquivos `.env`, chaves privadas (`*.key`, `*.pem`) e keystores (`*.p12`, `*.jks`) estritamente fora do controle de versão.

---

## English Summary

- **Supported version:** Only the `main` branch receives security updates.
- **Reporting vulnerabilities:** Please do **not** open public issues for security bugs. Report privately via **GitHub Security Advisories** or by email at **`privacidade@printweb.me`** with reproduction steps and impact details.
- **Rules of engagement:** Do not perform destructive testing, DoS, automated scanning against production, or access third-party user data.
- **Self-hosting hardening:** Always configure a strong random `JWT_SECRET` (256+ bits), enforce TLS (`DB_SSL_MODE=REQUIRED`), set `MERCADO_PAGO_WEBHOOK_SECRET`, restrict `CORS_ALLOWED_ORIGINS`, and keep `MANAGEMENT_ENDPOINT_HEALTH_SHOW_DETAILS=never`.
