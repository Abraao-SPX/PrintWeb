# PrintWeb

Plataforma Full-Stack para criação, organização e exportação de **fichas de estudo, resumos, mapas mentais, quizzes e flashcards com repetição espaçada (SRS)** impulsionada por Inteligência Artificial (Google Gemini) e exportação profissional em A4.

![Java](https://img.shields.io/badge/Java-21-007396?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.0-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## ✨ Funcionalidades

- **Editor Híbrido (Visual TipTap + Código Monaco):**
  - Edição visual rica com **TipTap 3** e blocos didáticos prontos (caixas de Dica, Importante, Atenção, Cuidado, Tabelas, Citações e Nós de Mapa Mental).
  - Edição direta de HTML/CSS com **Monaco Editor** e preview em tempo real.
- **Geração Inteligente com Google Gemini e Fallback em Cascata:**
  - Criação de fichas de estudo, formatação de anotações, mapas mentais, flashcards e **quizzes** a partir de anotações brutas.
  - Fallback automático entre múltiplos modelos configuráveis via `GEMINI_MODELS`, sanitização HTML com **JSoup** e proteção contra *prompt injection*.
- **Flashcards com Repetição Espaçada (SRS):**
  - Criação manual ou via IA, fila de cartões pendentes (`/api/flashcards/due`) e agendamento de revisões (`/api/flashcards/{id}/review`).
- **Organização e Compartilhamento Público:**
  - Pastas (`/api/folders`), tags (`/api/tags`), histórico paginado de documentos (`/pdfs`) e geração de links públicos via token (`/pdfs/public/**` e `/shared/**`).
- **Exportação A4 Profissional:**
  - Impressão vetorial nativa via **CSS Paged Media** com guias visuais de página A4.
  - Download de PDF paginado no navegador via **Paged.js** + `html2canvas` + `jsPDF`.
  - Gerador CLI headless via **Mozilla Firefox (Marionette)** em [`scripts/generate-pdf.py`](./scripts/generate-pdf.py).
- **Colaboração em Tempo Real (WebSocket + Yjs):**
  - Sincronização binária por sala de documento via `/ws/yjs` (`YjsSyncHandler`) integrada ao TipTap e Monaco com autenticação.
- **Segurança e Conformidade LGPD:**
  - Autenticação JWT Stateless com Refresh Token (`jjwt`), verificação de e-mail via SMTP (`JavaMailSender`), *rate limiting* com **Bucket4j** e headers de segurança (HSTS, CSP, `X-Frame-Options: DENY`).
  - Consentimento granular de cookies com Google Consent Mode e endpoints LGPD (`/api/lgpd/consent`, `/api/lgpd/my-data`).
- **Assinaturas com Mercado Pago:**
  - Planos Premium (1, 3, 6 e 12 meses) via Mercado Pago SDK Java (`PreferenceClient`) e webhook de confirmação (`/api/payment/webhook-mp`).

---

## 🏗️ Arquitetura

```text
PrintWeb/
├── src/main/java/me/printweb/
│   ├── config/          # Mercado Pago, WebMvc, WebSocket e YjsSyncHandler (/ws/yjs)
│   ├── controller/      # Auth, Generate (Gemini), Pdf, Flashcard, Folder, Tag, Payment, LGPD, SysHealth
│   ├── dto/             # Contratos de entrada/saída validados com Jakarta Validation
│   ├── job/             # Tarefas agendadas de manutenção
│   ├── model/           # Entidades JPA (User, PdfHistory, Flashcard, Folder, Tag, ConsentLog, PaymentHistory)
│   ├── repository/      # Repositórios Spring Data JPA
│   ├── security/        # SecurityConfig, JwtAuthFilter, JwtUtils
│   ├── service/         # AuthService, EmailService, FlashcardService, PdfService, RateLimitingService, SubscriptionService
│   └── util/            # DocumentHtmlSanitizer (JSoup) e utilitários
├── frontend/
│   └── src/
│       ├── components/  # Editor (TipTap + Monaco), Preview A4, Chat Tutor, Flashcards SRS, Modais LGPD
│       ├── pages/       # Planos (PricingPage), SysHealthPage, NotFoundPage
│       ├── services/    # printLayout, printService, pdfDownload (Paged.js + jsPDF), api
│       └── tests/       # Suíte de testes unitários e de integração (Vitest + Testing Library)
├── scripts/
│   └── generate-pdf.py  # Gerador CLI headless de PDF usando Firefox Marionette
├── Dockerfile           # Build multi-stage (Node 20 + Temurin 21 JDK/JRE)
└── docker-compose.yml   # Orquestração MySQL 8.0 + PrintWeb App
```

Em produção (via `Dockerfile`), o build do frontend (`frontend/dist`) é embutido em `src/main/resources/static/` e servido diretamente pelo Spring Boot na porta `8080`.

---

## 📋 Pré-requisitos

### Execução Local
- **Java 21** (JDK)
- **Node.js 20+** e **npm**
- **MySQL 8.0+**
- *(Opcional)* **Python 3 + Mozilla Firefox** para uso do script CLI [`scripts/generate-pdf.py`](./scripts/generate-pdf.py)

### Execução com Docker
- **Docker** e **Docker Compose**

---

## 🚀 Como Rodar o Projeto

### 1. Configurar Variáveis de Ambiente

Copie o arquivo de exemplo e preencha os valores necessários:

```bash
cp .env.example .env
```

Consulte todas as variáveis disponíveis em [`.env.example`](./.env.example). As principais para iniciar localmente são:
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_SSL_MODE`
- `JWT_SECRET` (mínimo 256 bits / 32+ caracteres aleatórios)
- `GEMINI_API_KEY` (necessária para os recursos de IA)

---

### 2. Rodar via Docker Compose (Recomendado)

Com o `.env` configurado (em Docker local, `DB_HOST=mysql` e `DB_SSL_MODE=DISABLED` já são aplicados no `docker-compose.yml`):

```bash
docker compose up --build -d
```

A aplicação ficará disponível em `http://localhost:8080`.

---

### 3. Rodar Localmente (Desenvolvimento)

#### Backend (Spring Boot)
```bash
chmod +x mvnw
./mvnw spring-boot:run
```

> **Nota:** por padrão o backend escuta a porta `8080` (configurável via `PORT`), alinhada ao proxy do Vite em [`frontend/vite.config.ts`](./frontend/vite.config.ts) (`VITE_API_TARGET`, padrão `http://localhost:8080`). Se alterar a porta do backend, ajuste `CORS_ALLOWED_ORIGINS` e `VITE_API_TARGET` conforme necessário.

#### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

O servidor de desenvolvimento do Vite abrirá em `http://localhost:5173`.

#### Gerador CLI de PDF (Opcional)
```bash
python3 scripts/generate-pdf.py caminho/do/arquivo.html saida.pdf
```

---

## 🧪 Testes e Build

### Backend (JUnit 5 + Spring Boot Test + H2)
```bash
./mvnw test
```

### Frontend (Vitest + Testing Library + jsdom)
```bash
cd frontend
npm test
npm run build
```

---

## 🔒 Segurança e Licença

- Política de segurança, divulgação responsável e recomendações de hardening para *self-hosting*: [**SECURITY.md**](./SECURITY.md)
- Distribuído sob a licença MIT: [**LICENSE**](./LICENSE)
