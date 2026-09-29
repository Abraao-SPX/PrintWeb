# Estágio 1: Build do Frontend (Vite)
FROM node:20-bookworm AS frontend-build
WORKDIR /app/frontend
# Copia o package.json e instala as dependências
COPY frontend/package*.json ./
RUN npm cache clean --force && npm install --prefer-online
# Copia o restante do código do frontend e faz o build
COPY frontend/ ./
RUN npm run build

# Estágio 2: Build do Backend (Spring Boot)
FROM eclipse-temurin:21-jdk AS backend-build
WORKDIR /app
COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .
RUN chmod +x mvnw
# Baixa as dependências do maven
RUN ./mvnw dependency:go-offline -B

# Copia o código fonte do backend
COPY src src
# Copia os arquivos gerados pelo Vite (Estágio 1) para a pasta static do Spring Boot
COPY --from=frontend-build /app/frontend/dist src/main/resources/static/

# Empacota a aplicação Java ignorando os testes
RUN ./mvnw clean package -DskipTests -Dmaven.test.skip=true

# Estágio 3: Imagem Final de Execução
FROM eclipse-temurin:21-jre
WORKDIR /app

# Copia o JAR final gerado no estágio do backend
COPY --from=backend-build /app/target/*.jar app.jar

# Expõe a porta 8080
EXPOSE 8080

# Cria usuário não-root por segurança
RUN addgroup --system app && adduser --system --ingroup app app
USER app

# Executa a aplicação
ENTRYPOINT ["java", "-jar", "app.jar"]