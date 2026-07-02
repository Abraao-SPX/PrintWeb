const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

const generalLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 300,
	standardHeaders: true,
	legacyHeaders: false,
	keyGenerator: (req) => req.headers['cf-connecting-ip'] || req.ip,
	message: {
		error: 'Muitas requisições detectadas. Tente novamente em alguns minutos.'
	}
});

const authLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 10,
	standardHeaders: true,
	legacyHeaders: false,
	keyGenerator: (req) => req.headers['cf-connecting-ip'] || req.ip,
	message: {
		error: 'Muitas tentativas de autenticação. Aguarde alguns minutos e tente novamente.'
	}
});

// Configuração segura do Helmet com CSP específica para os recursos necessários do frontend
app.use(helmet({
	contentSecurityPolicy: {
		directives: {
			defaultSrc: ["'self'"],
			scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://unpkg.com"],
			scriptSrcAttr: ["'unsafe-inline'"],
			styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
			fontSrc: ["'self'", "https://fonts.gstatic.com"],
			imgSrc: ["'self'", "data:", "blob:"],
			connectSrc: ["'self'"],
			frameSrc: ["'self'"],
		},
	},
}));

// Permite requisições apenas de origens confiáveis (CORS)
app.use(cors({
	origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : true,
	credentials: true
}));

// Protege contra poluição de parâmetros HTTP (HPP)
app.use(hpp());

// Middleware de log de requisições para depuração
app.use((req, res, next) => {
	const clientIp = req.headers['cf-connecting-ip'] || req.ip;
	console.log(`[HTTP] ${req.method} ${req.url} - IP: ${clientIp}`);
	next();
});

app.use(generalLimiter);

// Middleware para realizar o parse automático de corpos de requisição em formato JSON (limite de 5mb contra ataques DoS)
app.use(express.json({ limit: '5mb' }));

// Servir arquivos estáticos da pasta 'public' (sobe um nível para achar a pasta na raiz)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Protege as rotas mais visadas em ataques de força bruta e floods de login
app.use(['/login', '/register'], authLimiter);

// Registra as rotas da API
app.use('/', authRoutes);

module.exports = app;
