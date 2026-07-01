FROM node:20-alpine

# Instala ferramentas necessárias para compilar dependências nativas (se houver, como bcrypt)
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copia os arquivos de definição de pacotes
COPY package*.json ./

# Instala as dependências (compilando do zero para a arquitetura linux do container)
RUN npm install

# Copia os demais arquivos da aplicação
COPY . .

# Expõe a porta 3000
EXPOSE 3000

# Executa em modo de desenvolvimento
CMD ["npm", "run", "dev"]
