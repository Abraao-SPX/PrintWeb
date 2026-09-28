# 📁 PrintWeb - Study Generator

Gerador de fichas e mapas de estudo impulsionado por Inteligência Artificial. O sistema possui integração com o Monaco Editor para edição de conteúdo e possibilita a exportação final em formato PDF. Também implementa controle de rate limiting utilizando Bucket4j, além de arquitetura preparada para lidar com falhas (fallback de IA) e pagamentos (Mercado Pago).

## ⚙️ Arquitetura e Decisões
A aplicação adota uma arquitetura Full-Stack com um backend robusto em Spring Boot gerenciando a lógica de negócio, integrações externas e segurança. Servindo uma interface interativa construída com React e Vite.

- **Segurança (ADR-003):** Autenticação JWT Stateless com uso de Refresh Tokens.
- **Sistema de Fallback:** Tratamento inteligente de IA para balancear e lidar com indisponibilidade dos Modelos (Gemini e OpenAI).
- **Colaboração:** Sincronização e edição em tempo real com Yjs.

## 🛠️ Stack Tecnológica
- **Backend:** Spring Boot, Java, Bucket4j
- **Frontend:** React, Vite, Monaco Editor
- **Banco de Dados:** MySQL
- **Integrações de Inteligência Artificial:** Gemini API, OpenAI (GPT-3.5/GPT-4)
- **Serviços:** Resend (E-mail), Mercado Pago (Pagamentos)
- **Infraestrutura e DevOps:** Docker, AWS (EC2/S3)

## 🚀 Como Rodar o Projeto

*Lembre-se de configurar as variáveis de ambiente necessárias antes de iniciar.*

### Backend (Spring Boot)
O projeto conta com o wrapper do Maven na raiz.
```bash
./mvnw clean install
./mvnw spring-boot:run
```

### Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

### Docker
O projeto possui suporte a conteinerização (verifique o `docker-compose.yml` para iniciar via containers).

---
*Este repositório faz parte do portfólio técnico avançado (Tier 1 - Production Ready).*

