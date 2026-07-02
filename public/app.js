/* ==========================================================================
   LÓGICA DO FRONT-END - FÁBRICA DE PDFs COM AUTENTICAÇÃO INTEGRADA
   ========================================================================== */

// 1. CONSTANTES E ESTADOS GLOBAIS
if (typeof lucide === 'undefined') {
  window.lucide = {
    createIcons: () => console.warn('Lucide não foi carregado corretamente.')
  };
}
const PROMPT_MESTRE_TEXT = `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para ser convertido em PDF pelo wkhtmltopdf.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS:
Use exatamente a estrutura HTML e CSS abaixo. Não remova nenhuma classe.
- Cor Principal (Azul Escuro): #0d2b45 (use para h1, h2, h3, cabeçalhos de tabela e tags de info).
- Cor de Destaque (Dourado): #e0a82e (use para a linha debaixo do h1, borda esquerda do h2 e links).
- Fundo do código: #f6f8fa.
- Tamanho da fonte do body: 10.5pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>Título do Documento</h1> (Apenas um por documento).
- <h2>X · Título da Seção</h2> (Sempre numerado, ex: "1 · Introdução", "2 · Prática").
- <h3>Subtítulo</h3> (Sem a barra dourada lateral).
- <p>Parágrafos normais, justificados.</p>
- <code>comando</code> para pequenos trechos de código dentro do texto.
- <div class="pagebreak"></div> para forçar quebras de página entre grandes seções de conteúdo.

3. CAIXAS DE DESTAQUE:
- Informação/Dica (Azul): <div class="info"><span class="tag">Dica</span>Seu texto</div>
- Sucesso/Explicação (Verde): <div class="what"><span class="tag">Importante</span>Seu texto</div>
- Atenção/Cuidado (Amarela): <div class="warn"><span class="tag">Atenção</span>Seu texto</div>
- Alerta Crítico (Vermelha): <div class="crit"><span class="tag">Cuidado</span>Seu texto</div>

4. TABELAS (Classe "lines"):
Use para listar termos, comandos ou rotas.
<table class="lines">
  <thead>
    <tr><th>Coluna 1</th><th>Coluna 2</th></tr>
  </thead>
  <tbody>
    <tr><td class="code-cell">texto_codigo</td><td>Descrição</td></tr>
  </tbody>
</table>

5. BLOCOS DE CÓDIGO (Syntax Highlighting Manual):
Sempre envolva blocos de código com a classe "codewrap". Pinte os elementos do código manualmente usando:
- <span class="k">palavra-chave</span> (para: const, function, return, let, class, if, import, etc.)
- <span class="s">"texto/string"</span> (para strings)
- <span class="c">// comentário</span> (para comentário)
- <span class="f">nomeFuncao</span> (para chamadas de função)
- <span class="n">123</span> (para números)
* IMPORTANTE: No HTML do código, substitua < por &lt; e > por &gt; para não quebrar o arquivo.

HTML BASE QUE VOCÊ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 10.5pt;
      line-height: 1.6;
      color: #2c3e50;
      margin: 0;
      padding: 30px;
      background-color: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 820px;
        margin: 20px auto;
        padding: 30px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border-radius: 8px;
        border: 1px solid #e1e4e8;
        background-color: #ffffff;
      }
      html { background-color: #f8f9fa; }
    }
    h1 {
      font-size: 22pt;
      color: #0d2b45;
      border-bottom: 3px solid #e0a82e;
      padding-bottom: 10px;
      margin-top: 0;
      margin-bottom: 18pt;
      font-weight: 800;
      letter-spacing: -0.5px;
      break-after: avoid;
      page-break-after: avoid;
    }
    h2 {
      font-size: 14pt;
      color: #0d2b45;
      margin-top: 24pt;
      margin-bottom: 12pt;
      border-left: 4px solid #e0a82e;
      padding-left: 12px;
      font-weight: 700;
      letter-spacing: -0.3px;
      break-after: avoid;
      page-break-after: avoid;
    }
    h3 {
      font-size: 11.5pt;
      color: #0d2b45;
      margin-top: 18pt;
      margin-bottom: 8pt;
      font-weight: 600;
      break-after: avoid;
      page-break-after: avoid;
    }
    p { 
      margin-top: 0; 
      margin-bottom: 12pt; 
      text-align: justify; 
      orphans: 3;
      widows: 3;
    }
    strong { color: #0d2b45; }
    a { color: #0d2b45; text-decoration: none; font-weight: 600; border-bottom: 1px solid #e0a82e; }
    code {
      font-family: Consolas, "Liberation Mono", Menlo, Courier, monospace;
      background-color: #f6f8fa;
      color: #c41d7f;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 9.5pt;
      border: 1px solid #eaecef;
    }
    .info, .what, .warn, .crit {
      padding: 14px 18px;
      margin: 16pt 0;
      border-radius: 6px;
      border-left: 5px solid;
      font-size: 10pt;
      line-height: 1.5;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info { border-color: #0d2b45; background-color: #f0f4f8; }
    .info .tag { background-color: #0d2b45; color: #ffffff; }
    .what { border-color: #2e7d32; background-color: #edf7ed; }
    .what .tag { background-color: #2e7d32; color: #ffffff; }
    .warn { border-color: #f57f17; background-color: #fffde7; }
    .warn .tag { background-color: #f57f17; color: #ffffff; }
    .crit { border-color: #c62828; background-color: #ffebee; }
    .crit .tag { background-color: #c62828; color: #ffffff; }
    .tag {
      display: inline-block;
      padding: 3px 8px;
      font-size: 7.5pt;
      font-weight: bold;
      border-radius: 4px;
      margin-right: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      vertical-align: middle;
    }
    .codewrap {
      margin: 16pt 0;
      border: 1px solid #e1e4e8;
      border-radius: 6px;
      overflow: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .codelabel {
      display: block;
      background-color: #f1f3f5;
      border-bottom: 1px solid #e1e4e8;
      padding: 8px 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 8.5pt;
      font-weight: 600;
      color: #495057;
    }
    pre { background: #f6f8fa; margin: 0; padding: 14px; overflow-x: auto; }
    pre code {
      background: transparent;
      padding: 0;
      border: none;
      color: #24292e;
      font-family: Consolas, "Liberation Mono", Menlo, Courier, monospace;
      font-size: 9.5pt;
      white-space: pre;
    }
    .k { color: #d73a49; font-weight: bold; }
    .s { color: #032f62; }
    .c { color: #6a737d; font-style: italic; }
    .f { color: #6f42c1; }
    .n { color: #005cc5; }
    table.lines { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 16pt 0; 
      break-inside: avoid;
      page-break-inside: avoid;
    }
    table.lines th {
      background-color: #0d2b45;
      color: #ffffff;
      text-align: left;
      padding: 10px 12px;
      font-size: 9.5pt;
      font-weight: 600;
      border: 1px solid #0d2b45;
    }
    table.lines td { padding: 10px 12px; border-bottom: 1px solid #e1e4e8; font-size: 9.5pt; vertical-align: top; }
    table.lines tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    table.lines tr:nth-child(even) { background-color: #f8f9fa; }
    .code-cell { font-family: Consolas, "Liberation Mono", Menlo, Courier, monospace; color: #032f62; font-size: 9pt; white-space: pre; }
    .pagebreak { page-break-before: always; clear: both; }
  </style>
</head>
<body>

  <!-- Insira o conteúdo estruturado aqui -->

</body>
</html>

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.

Aqui está o assunto/conteúdo que você deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÇÕES OU ASSUNTO AQUI]`;

const state = {
  activeTab: 'login',
  token: localStorage.getItem('accessToken') || null,
  activePdfId: null
};

// 2. INICIALIZAÇÃO DA PÁGINA
document.addEventListener('DOMContentLoaded', () => {
  // Alerta caso abra o arquivo diretamente pelo navegador (file://)
  if (window.location.protocol === 'file:') {
    alert('ATENÇÃO: Você abriu o arquivo HTML diretamente como um arquivo local (file://). Para que as requisições de cadastro, login e histórico funcionem, você DEVE acessar o site digitando o endereço http://localhost:3000 no seu navegador!');
  }

  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (tabLogin) {
    tabLogin.addEventListener('click', () => switchTab('login'));
  }

  if (tabRegister) {
    tabRegister.addEventListener('click', () => switchTab('register'));
  }

  // Cria os ícones do Lucide
  lucide.createIcons();

  // Monitora alterações na senha para indicar força
  const registerPasswordInput = document.getElementById('registerPassword');
  if (registerPasswordInput) {
    registerPasswordInput.addEventListener('input', checkPasswordStrength);
  }

  // Preenche o modal do prompt com o texto fixo
  const promptTextarea = document.getElementById('promptTextarea');
  if (promptTextarea) {
    promptTextarea.value = PROMPT_MESTRE_TEXT;
  }

  // Tenta realizar o auto-login
  checkAutoLogin();
});

// 3. CONTROLE DE ABAS E INPUTS (TELA DE AUTH)
function switchTab(tab) {
  if (state.activeTab === tab) return;
  state.activeTab = tab;
  
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const indicator = document.querySelector('.tab-indicator');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const forgotForm = document.getElementById('forgotForm');

  const hideForm = (form) => {
    if (form) {
      form.style.display = 'none';
      form.style.opacity = '0';
      form.classList.remove('active');
    }
  };

  const showForm = (form) => {
    if (form) {
      form.style.display = 'flex';
      form.style.opacity = '1';
      form.classList.add('active');
    }
  };

  if (tab === 'login') {
    if (tabLogin) tabLogin.classList.add('active');
    if (tabRegister) tabRegister.classList.remove('active');
    if (indicator) {
      indicator.style.opacity = '1';
      indicator.style.transform = 'translateX(0)';
    }
    showForm(loginForm);
    hideForm(registerForm);
    hideForm(forgotForm);
  } else if (tab === 'register') {
    if (tabLogin) tabLogin.classList.remove('active');
    if (tabRegister) tabRegister.classList.add('active');
    if (indicator) {
      indicator.style.opacity = '1';
      indicator.style.transform = 'translateX(100%)';
    }
    hideForm(loginForm);
    showForm(registerForm);
    hideForm(forgotForm);
  } else if (tab === 'forgot') {
    if (tabLogin) tabLogin.classList.remove('active');
    if (tabRegister) tabRegister.classList.remove('active');
    if (indicator) {
      indicator.style.opacity = '0';
    }
    hideForm(loginForm);
    hideForm(registerForm);
    showForm(forgotForm);
  }
}

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  const wrapper = input.parentElement;
  const icon = wrapper.querySelector('.eye-icon');
  
  if (input.type === 'password') {
    input.type = 'text';
    icon.setAttribute('data-lucide', 'eye-off');
  } else {
    input.type = 'password';
    icon.setAttribute('data-lucide', 'eye');
  }
  lucide.createIcons({ attrs: { class: 'eye-icon' } });
}

function checkPasswordStrength() {
  const password = this.value;
  const fill = document.getElementById('strengthFill');
  const text = document.getElementById('strengthText');
  
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (password.length === 0) {
    fill.style.width = '0%';
    fill.style.background = '#6b7280';
    text.innerText = 'Segurança da senha';
    text.style.color = '#9ca3af';
  } else if (score <= 1) {
    fill.style.width = '25%';
    fill.style.background = '#ef4444';
    text.innerText = 'Senha fraca (letras + números)';
    text.style.color = '#f87171';
  } else if (score === 2) {
    fill.style.width = '50%';
    fill.style.background = '#f59e0b';
    text.innerText = 'Senha média (adicione símbolos)';
    text.style.color = '#fbbf24';
  } else if (score === 3) {
    fill.style.width = '75%';
    fill.style.background = '#3b82f6';
    text.innerText = 'Senha forte';
    text.style.color = '#60a5fa';
  } else {
    fill.style.width = '100%';
    fill.style.background = '#10b981';
    text.innerText = 'Senha excelente!';
    text.style.color = '#34d399';
  }
}

// 4. CHAMADAS DE AUTENTICAÇÃO DA API
async function handleLogin(event) {
  event.preventDefault();
  
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const submitBtn = document.getElementById('btnLoginSubmit');
  
  const email = emailInput.value;
  const password = passwordInput.value;

  submitBtn.classList.add('btn-loading');

  try {
    const response = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Erro de autenticação.');
    }

    localStorage.setItem('accessToken', data.accessToken);
    state.token = data.accessToken;

    showToast('Login realizado com sucesso!', 'success');
    
    // Limpa os campos
    if (emailInput) emailInput.value = '';
    if (passwordInput) passwordInput.value = '';
    
    // Libera a tela principal da Fábrica de PDFs
    initializePDFMaker();

  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    submitBtn.classList.remove('btn-loading');
  }
}

async function handleRegister(event) {
  event.preventDefault();

  const usernameInput = document.getElementById('registerUsername');
  const emailInput = document.getElementById('registerEmail');
  const passwordInput = document.getElementById('registerPassword');
  const submitBtn = document.getElementById('btnRegisterSubmit');

  const username = usernameInput.value;
  const email = emailInput.value;
  const password = passwordInput.value;

  submitBtn.classList.add('btn-loading');

  try {
    const response = await fetch('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Erro ao criar conta.');
    }

    localStorage.setItem('accessToken', data.accessToken);
    state.token = data.accessToken;

    showToast('Conta criada e logada com sucesso!', 'success');

    // Limpa campos
    usernameInput.value = '';
    emailInput.value = '';
    passwordInput.value = '';
    document.getElementById('strengthFill').style.width = '0%';
    
    initializePDFMaker();

  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    submitBtn.classList.remove('btn-loading');
  }
}

async function handleRequestCode(event) {
  if (event) event.preventDefault();

  const emailInput = document.getElementById('forgotEmail');
  const btn = document.getElementById('btnRequestCode');
  
  const email = emailInput.value;
  if (!email || !email.includes('@')) {
    showToast('Por favor, informe um e-mail válido.', 'error');
    return;
  }

  btn.classList.add('btn-loading');

  try {
    const response = await fetch('/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Erro ao solicitar código de recuperação.');
    }

    showToast('Código de verificação enviado! Verifique seu e-mail.', 'success');

    // Transiciona para a Etapa 2
    document.getElementById('forgotStep1').style.display = 'none';
    const step2 = document.getElementById('forgotStep2');
    step2.style.display = 'flex';
    
    // Adiciona required nos novos campos
    document.getElementById('forgotCode').required = true;
    document.getElementById('forgotNewPassword').required = true;
    document.getElementById('forgotConfirmPassword').required = true;

  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    btn.classList.remove('btn-loading');
  }
}

async function handleForgotPasswordSubmit(event) {
  event.preventDefault();

  const email = document.getElementById('forgotEmail').value;
  const code = document.getElementById('forgotCode').value;
  const newPassword = document.getElementById('forgotNewPassword').value;
  const confirmPassword = document.getElementById('forgotConfirmPassword').value;
  const submitBtn = document.getElementById('btnForgotSubmit');

  if (newPassword !== confirmPassword) {
    showToast('A confirmação da senha não coincide com a nova senha.', 'error');
    return;
  }

  if (newPassword.length < 8) {
    showToast('A senha deve conter no mínimo 8 caracteres.', 'error');
    return;
  }

  submitBtn.classList.add('btn-loading');

  try {
    const response = await fetch('/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, newPassword, confirmPassword })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Erro ao redefinir a senha.');
    }

    showToast('Senha redefinida com sucesso! Você já pode entrar.', 'success');

    // Reseta formulários e redireciona
    resetForgotFormSteps();
    switchTab('login');

  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    submitBtn.classList.remove('btn-loading');
  }
}

function resetForgotFormSteps() {
  const step1 = document.getElementById('forgotStep1');
  const step2 = document.getElementById('forgotStep2');

  if (step1) step1.style.display = 'flex';
  if (step2) step2.style.display = 'none';

  // Limpa inputs
  const emailInput = document.getElementById('forgotEmail');
  const codeInput = document.getElementById('forgotCode');
  const newPassInput = document.getElementById('forgotNewPassword');
  const confirmPassInput = document.getElementById('forgotConfirmPassword');

  if (emailInput) {
    emailInput.value = '';
    emailInput.required = true;
  }
  if (codeInput) {
    codeInput.value = '';
    codeInput.required = false;
  }
  if (newPassInput) {
    newPassInput.value = '';
    newPassInput.required = false;
  }
  if (confirmPassInput) {
    confirmPassInput.value = '';
    confirmPassInput.required = false;
  }
}

async function handleLogout() {
  try {
    // Comunicação stateless
    await fetch('/logout', { method: 'POST' });
  } catch (e) {
    console.error('Falha de logout no servidor:', e);
  } finally {
    localStorage.removeItem('accessToken');
    state.token = null;

    // Volta para o overlay de login
    document.getElementById('appContainer').classList.add('hidden');
    document.getElementById('authOverlay').classList.remove('hidden');
    switchTab('login');
    showToast('Sessão encerrada com sucesso.', 'info');
  }
}

// Verifica token no carregamento da página
async function checkAutoLogin() {
  if (state.token) {
    try {
      const response = await fetch('/protected', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${state.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        showToast('Sessão restaurada automaticamente!', 'success');
        initializePDFMaker();
      } else {
        localStorage.removeItem('accessToken');
        state.token = null;
      }
    } catch (e) {
      console.error('Falha no auto-login silencioso:', e);
    }
  }
}

// 5. INICIALIZAÇÃO DA FÁBRICA DE PDFs (TELA PROTEGIDA)
function initializePDFMaker() {
  document.getElementById('authOverlay').classList.add('hidden');
  document.getElementById('appContainer').classList.remove('hidden');
  
  // Renderiza ícones da tela principal
  lucide.createIcons();
  
  // Carrega o exemplo padrão no editor do PDF Maker
  loadSampleToEditor();
  
  // Carrega o histórico de PDFs salvos no banco
  loadHistory();
}


// ==========================================
// 6. FUNÇÕES DA FÁBRICA DE PDFs (MIGRADAS)
// ==========================================
function getFinalHTML() {
  const inputCode = document.getElementById('htmlInput').value;
  const cssStyles = document.getElementById('templateStyles').innerText;
  
  let finalHTML = "";
  
  if (!inputCode.includes('<html') && !inputCode.includes('<HTML')) {
    finalHTML = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <style>${cssStyles}</style>
      </head>
      <body>
        ${inputCode}
      </body>
      </html>
    `;
  } else {
    if (!inputCode.includes('<style') && !inputCode.includes('<STYLE')) {
      finalHTML = inputCode.replace('</head>', `<style>${cssStyles}</style></head>`);
      if (finalHTML === inputCode) {
        finalHTML = inputCode.replace('<body>', `<body><style>${cssStyles}</style>`);
      }
    } else {
      finalHTML = inputCode;
    }
  }
  return finalHTML;
}

function updatePreview() {
  const finalHTML = getFinalHTML();
  const iframe = document.getElementById('previewFrame');
  if (!iframe) return;
  const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
  
  iframeDoc.open();
  iframeDoc.write(finalHTML);
  iframeDoc.close();
}

function loadSampleToEditor() {
  state.activePdfId = null;
  const sample = `<h1>Minhas Fichas de Estudo Dinâmicas</h1>
<p>Este é um exemplo de assunto inserido diretamente na fábrica de PDFs. Você pode editar o código aqui na esquerda e a visualização na direita se atualizará automaticamente.</p>

<h2>1 · Conceito de API</h2>
<p>Uma <strong>API (Application Programming Interface)</strong> permite que dois softwares conversem entre si de forma estruturada.</p>

<div class="info">
  <span class="tag">Dica</span> Use o botão "Baixar PDF Direto" no topo direito para salvar o PDF diretamente de forma automática.
</div>

<h2>2 · Tabela de Comandos</h2>
<table class="lines">
  <thead>
    <tr><th>Método</th><th>Rota</th><th>Descrição</th></tr>
  </thead>
  <tbody>
    <tr><td class="code-cell">GET</td><td>/status</td><td>Verifica o estado da API</td></tr>
    <tr><td class="code-cell">POST</td><td>/login</td><td>Realiza autenticação de usuário</td></tr>
  </tbody>
</table>

<div class="pagebreak"></div>

<h2>3 · Bloco de Código</h2>
<div class="codewrap">
  <div class="codelabel">script.js</div>
  <pre><code><span class="k">const</span> express = <span class="f">require</span>(<span class="s">'express'</span>);
<span class="k">const</span> app = <span class="f">express</span>();
app.<span class="f">listen</span>(<span class="n">3000</span>);</code></pre>
</div>`;

  document.getElementById('htmlInput').value = sample;
  updatePreview();
}

function clearEditor() {
  state.activePdfId = null;
  document.getElementById('htmlInput').value = "";
  updatePreview();
}

// Método A: Imprimir/Salvar via Impressora (Cria PDF vetorial de alta qualidade)
function generateDirectPDF() {
  const inputCode = document.getElementById('htmlInput').value;
  if (!inputCode.trim()) {
    showToast("Por favor, insira algum código HTML no editor primeiro!", "error");
    return;
  }
  
  // Extrai título do h1 para salvar no histórico
  const parser = new DOMParser();
  const doc = parser.parseFromString(inputCode, 'text/html');
  const h1 = doc.querySelector('h1');
  let title = 'Ficha de Estudos';
  if (h1 && h1.innerText) {
    title = h1.innerText.trim();
  }
  
  // Salva no histórico de forma assíncrona
  savePdfToHistory(title, inputCode);

  const finalHTML = getFinalHTML();
  const printWindow = window.open('', '_blank');
  printWindow.document.open();
  printWindow.document.write(finalHTML);
  printWindow.document.close();
  
  printWindow.focus();
  setTimeout(function() {
    printWindow.print();
  }, 500);
}

// Método B: Download Direto via html2pdf.js
function downloadPDFDirectly() {
  const inputCode = document.getElementById('htmlInput').value;
  if (!inputCode.trim()) {
    showToast("Por favor, insira algum código HTML no editor primeiro!", "error");
    return;
  }

  let rawHTML = getFinalHTML();
  const overrideStyle = `
    <style>
      body {
        max-width: none !important;
        margin: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        border: none !important;
        background: #ffffff !important;
      }
      html { background: #ffffff !important; }
    </style>
  `;
  const finalHTMLForDownload = rawHTML.replace('</head>', `${overrideStyle}</head>`);

  const opt = {
    margin:       [15, 15, 15, 15],
    filename:     'ficha_de_estudos.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true, logging: false },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak:    { mode: ['css', 'legacy'] }
  };

  const parser = new DOMParser();
  const doc = parser.parseFromString(inputCode, 'text/html');
  const h1 = doc.querySelector('h1');
  let title = 'Ficha de Estudos';
  if (h1 && h1.innerText) {
    let cleanName = h1.innerText.toLowerCase()
                      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                      .replace(/[^a-z0-9]/g, '_') + '.pdf';
    opt.filename = cleanName;
    title = h1.innerText.trim();
  }

  const btn = document.querySelector('button[onclick="downloadPDFDirectly()"]');
  const originalText = btn.innerHTML;
  btn.innerHTML = "⏳ Gerando...";
  btn.disabled = true;

  // Salva no histórico de forma assíncrona
  savePdfToHistory(title, inputCode);

  html2pdf().set(opt).from(finalHTMLForDownload).save()
    .then(() => {
      btn.innerHTML = originalText;
      btn.disabled = false;
      showToast('PDF baixado com sucesso!', 'success');
    })
    .catch(err => {
      console.error(err);
      showToast('Erro ao baixar diretamente. Use o botão "Salvar via Impressão".', 'error');
      btn.innerHTML = originalText;
      btn.disabled = false;
    });
}

function openHowToUseModal() {
  const modal = document.getElementById('howToUseModal');
  if (modal) modal.classList.add('active');
}

function closeHowToUseModal() {
  const modal = document.getElementById('howToUseModal');
  if (modal) modal.classList.remove('active');
}

function openPromptModal() {
  const modal = document.getElementById('promptModal');
  modal.classList.add('active');
}

function closePromptModal() {
  const modal = document.getElementById('promptModal');
  modal.classList.remove('active');
}

function copyPromptText() {
  const textarea = document.getElementById('promptTextarea');
  textarea.select();
  textarea.setSelectionRange(0, 99999);
  
  try {
    navigator.clipboard.writeText(textarea.value).then(() => {
      showToast('Prompt copiado!', 'success');
      closePromptModal();
    });
  } catch (err) {
    document.execCommand('copy');
    showToast('Prompt copiado!', 'success');
    closePromptModal();
  }
}

// 7. TOAST FEEDBACKS & SANITIZAÇÃO
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconName = 'info';
  if (type === 'success') iconName = 'check-circle';
  if (type === 'error') iconName = 'alert-octagon';

  toast.innerHTML = `
    <i data-lucide="${iconName}" class="toast-icon"></i>
    <span>${escapeHTML(message)}</span>
  `;

  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.classList.add('toast-fade-out');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 4000);
}

// ==========================================
// 8. FUNÇÕES DE HISTÓRICO DE PDFs
// ==========================================
async function savePdfToHistory(title, rawHTML) {
  if (!state.token) return;
  try {
    let response;
    if (state.activePdfId) {
      response = await fetch(`/pdfs/${state.activePdfId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${state.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, htmlContent: rawHTML })
      });
    } else {
      response = await fetch('/pdfs', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${state.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, htmlContent: rawHTML })
      });
      if (response.ok) {
        const result = await response.json();
        state.activePdfId = result.pdf.id;
      }
    }
    if (response.ok) {
      loadHistory();
    }
  } catch (err) {
    console.error('Erro ao salvar no histórico:', err);
  }
}

let autosaveTimeout = null;

function triggerAutosave() {
  clearTimeout(autosaveTimeout);
  
  const historyHeader = document.querySelector('.history-header h3');
  const originalText = historyHeader.innerHTML;
  historyHeader.innerHTML = '<i data-lucide="loader" class="spin"></i> Salvando...';
  lucide.createIcons();

  autosaveTimeout = setTimeout(async () => {
    const inputCode = document.getElementById('htmlInput').value;
    if (!inputCode.trim()) {
      historyHeader.innerHTML = originalText;
      lucide.createIcons();
      return;
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(inputCode, 'text/html');
    const h1 = doc.querySelector('h1');
    let title = 'Ficha de Estudos';
    if (h1 && h1.innerText) {
      title = h1.innerText.trim();
    }

    await savePdfToHistory(title, inputCode);
    
    historyHeader.innerHTML = originalText;
    lucide.createIcons();
  }, 1500);
}

async function loadHistory() {
  if (!state.token) return;

  const historyList = document.getElementById('historyList');
  if (!historyList) return;

  try {
    const response = await fetch('/pdfs', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${state.token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Falha ao carregar histórico.');
    }

    const pdfs = await response.json();
    historyList.innerHTML = '';

    if (pdfs.length === 0) {
      historyList.innerHTML = '<p class="history-empty">Nenhum PDF no histórico.</p>';
      return;
    }

    pdfs.forEach(pdf => {
      const formattedDate = new Date(pdf.createdAt).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const item = document.createElement('div');
      item.className = 'history-item';
      item.innerHTML = `
        <div class="history-item-info">
          <span class="history-item-title" title="${escapeHTML(pdf.title)}">${escapeHTML(pdf.title)}</span>
          <span class="history-item-date">${formattedDate}</span>
        </div>
        <div class="history-item-actions">
          <button class="btn-history btn-history-load" onclick="loadPdfFromHistory(${pdf.id})" title="Carregar no Editor">
            <i data-lucide="edit-3"></i>
          </button>
          <button class="btn-history" onclick="downloadPdfFromHistory(${pdf.id})" title="Baixar PDF">
            <i data-lucide="download"></i>
          </button>
          <button class="btn-history btn-history-delete" onclick="deletePdfFromHistory(${pdf.id})" title="Excluir">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      `;
      historyList.appendChild(item);
    });

    lucide.createIcons();

  } catch (error) {
    console.error(error);
    historyList.innerHTML = '<p class="history-empty" style="color: #ff6b6b;">Erro ao carregar histórico.</p>';
  }
}

async function loadPdfFromHistory(id) {
  if (!state.token) return;
  showToast('Carregando PDF do histórico...', 'info');
  try {
    const response = await fetch(`/pdfs/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${state.token}`
      }
    });
    if (!response.ok) throw new Error('Erro ao buscar PDF.');
    const pdf = await response.json();
    state.activePdfId = id;
    document.getElementById('htmlInput').value = pdf.htmlContent;
    updatePreview();
    showToast('Ficha de estudos carregada no editor!', 'success');
  } catch (err) {
    showToast('Falha ao carregar a ficha de estudos.', 'error');
  }
}

async function downloadPdfFromHistory(id) {
  if (!state.token) return;
  showToast('Gerando download do PDF...', 'info');
  try {
    const response = await fetch(`/pdfs/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${state.token}`
      }
    });
    if (!response.ok) throw new Error('Erro ao buscar PDF.');
    const pdf = await response.json();
    
    let rawHTML = pdf.htmlContent;
    const cssStyles = document.getElementById('templateStyles').innerText;
    let finalHTML = "";
    
    if (!rawHTML.includes('<html') && !rawHTML.includes('<HTML')) {
      finalHTML = `
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
          <meta charset="UTF-8">
          <style>${cssStyles}</style>
        </head>
        <body>
          ${rawHTML}
        </body>
        </html>
      `;
    } else {
      if (!rawHTML.includes('<style') && !rawHTML.includes('<STYLE')) {
        finalHTML = rawHTML.replace('</head>', `<style>${cssStyles}</style></head>`);
        if (finalHTML === rawHTML) {
          finalHTML = rawHTML.replace('<body>', `<body><style>${cssStyles}</style>`);
        }
      } else {
        finalHTML = rawHTML;
      }
    }

    const overrideStyle = `
      <style>
        body {
          max-width: none !important;
          margin: 0 !important;
          padding: 0 !important;
          box-shadow: none !important;
          border: none !important;
          background: #ffffff !important;
        }
        html { background: #ffffff !important; }
      </style>
    `;
    const finalHTMLForDownload = finalHTML.replace('</head>', `${overrideStyle}</head>`);

    const opt = {
      margin:       [15, 15, 15, 15],
      filename:     pdf.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '_') + '.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak:    { mode: ['css', 'legacy'] }
    };

    html2pdf().set(opt).from(finalHTMLForDownload).save()
      .then(() => {
        showToast('PDF baixado com sucesso!', 'success');
      })
      .catch(err => {
        console.error(err);
        showToast('Erro ao baixar PDF.', 'error');
      });
  } catch (err) {
    showToast('Falha ao baixar a ficha de estudos.', 'error');
  }
}

async function deletePdfFromHistory(id) {
  if (!state.token) return;
  if (!confirm('Deseja realmente excluir esta ficha de estudos do histórico?')) return;
  try {
    const response = await fetch(`/pdfs/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${state.token}`
      }
    });
    if (response.ok) {
      showToast('Ficha de estudos excluída do histórico!', 'success');
      loadHistory();
    } else {
      throw new Error();
    }
  } catch (err) {
    showToast('Erro ao excluir ficha de estudos.', 'error');
  }
}
