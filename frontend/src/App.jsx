import { useState, useEffect, useRef } from 'react';
import Editor, { loader } from '@monaco-editor/react';
import './index.css';

loader.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.43.0/min/vs' } });

function App() {
  const [authTab, setAuthTab] = useState('login');
  const [isDarkMode, setIsDarkMode] = useState(false); // Default light
  const [code, setCode] = useState('');
  const [activeFormat, setActiveFormat] = useState('pdf');
  const [activeTheme, setActiveTheme] = useState('classic');
  const editorRef = useRef(null);
  const isSyncingRef = useRef(false);

  useEffect(() => {
    // Aplica o modo escuro no início
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  useEffect(() => {
    setTimeout(() => {
      window.document.dispatchEvent(new Event("DOMContentLoaded", { bubbles: true, cancelable: true }));
      if (window.lucide && window.lucide.createIcons) {
        window.lucide.createIcons();
      }
      if (typeof window.checkSession === 'function') {
        window.checkSession();
      }
      
      // Inicializa os selects legados baseados nos states padrão
      const formatSelect = document.getElementById('formatSelect');
      if (formatSelect) { formatSelect.value = activeFormat; }
      const themeSelect = document.getElementById('themeSelect');
      if (themeSelect) { themeSelect.value = activeTheme; }
      
      // Pega o código inicial se houver
      const htmlInput = document.getElementById('htmlInput');
      if (htmlInput && htmlInput.value) {
        setCode(htmlInput.value);
      }
    }, 100);

    // Expõe função para o app.js sincronizar de volta
    window.syncMonaco = (newCode) => {
      isSyncingRef.current = true;
      setCode(newCode);
      setTimeout(() => { isSyncingRef.current = false; }, 50);
    };
  }, []);

  const handleEditorChange = (value) => {
    if (isSyncingRef.current) return;
    setCode(value);
    const htmlInput = document.getElementById('htmlInput');
    if (htmlInput) {
      // Atualiza o textarea oculto sem disparar eventos em loop
      window.isSyncingFromIframe = true;
      htmlInput.value = value;
      window.isSyncingFromIframe = false;
    }
    
    if (window.updatePreview) window.updatePreview();
    if (window.triggerAutosave) window.triggerAutosave();
  };

  const execIframeCommand = (command, value = null) => {
    const iframe = document.getElementById('previewFrame');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.document.execCommand(command, false, value);
      iframe.contentWindow.document.body.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const triggerImageUpload = () => {
    const url = prompt("Cole a URL da imagem (ex: https://site.com/foto.jpg ou Base64):");
    if (url) {
      execIframeCommand('insertImage', url);
    }
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
  };

  const insertSnippet = (snippetHtml) => {
    // Se o iframe estiver focado, insere diretamente nele (WYSIWYG)
    const iframe = document.getElementById('previewFrame');
    if (iframe && document.activeElement === iframe) {
      iframe.contentWindow.document.execCommand('insertHTML', false, snippetHtml);
      iframe.contentWindow.document.body.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }

    // Caso contrário, insere no Monaco Editor
    const editor = editorRef.current;
    if (editor) {
      const selection = editor.getSelection();
      const op = { identifier: { major: 1, minor: 1 }, range: selection, text: snippetHtml, forceMoveMarkers: true };
      editor.executeEdits("snippets", [op]);
      editor.focus();
    } else {
      setCode(prev => prev + '\n' + snippetHtml);
    }
  };

  const selectFormat = (format) => {
    setActiveFormat(format);
    const formatSelect = document.getElementById('formatSelect');
    if (formatSelect) {
      formatSelect.value = format;
      if (window.changeDocumentFormat) window.changeDocumentFormat(format);
    }
  };

  const selectTheme = (theme) => {
    setActiveTheme(theme);
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect) {
      themeSelect.value = theme;
      if (window.changePDFTheme) window.changePDFTheme(theme);
    }
  };

  return (
    <>
      <div id="appContainer" className="app-container hidden">
        <header>
          <div className="logo">
            <div className="logo-icon">
              <i data-lucide="file-text" style={{ width: 20, height: 20 }}></i>
            </div>
            <div className="logo-text">
              <h1>PrintWeb</h1>
              <p>Editor & Conversor de PDFs</p>
            </div>
          </div>
          <div className="nav-actions">
            <button className="btn btn-secondary" onClick={toggleDarkMode} title="Modo Escuro / Claro">
              {isDarkMode ? <i data-lucide="sun"></i> : <i data-lucide="moon"></i>}
              <span className="btn-text">{isDarkMode ? 'Modo Claro' : 'Modo Escuro'}</span>
            </button>
            <button className="btn btn-secondary" onClick={() => document.getElementById('historyPanel').classList.toggle('active')} title="Histórico">
              <i data-lucide="history"></i> <span className="btn-text">Histórico</span>
            </button>
            <button className="btn btn-secondary" onClick={() => window.openHowToUseModal && window.openHowToUseModal()} title="Como Usar">
              <i data-lucide="help-circle"></i> <span className="btn-text">Como Usar</span>
            </button>
            <button className="btn btn-secondary" onClick={() => window.openPromptModal && window.openPromptModal()} title="Instruções do Prompt">
              <i data-lucide="terminal"></i> <span className="btn-text">Instruções do Prompt</span>
            </button>
            <button className="btn btn-danger" onClick={() => window.handleLogout && window.handleLogout()} title="Sair">
              <i data-lucide="log-out"></i> <span className="btn-text">Sair</span>
            </button>
          </div>
        </header>

        {/* ... history panel omitted for brevity ... */}
        <div id="historyPanel" className="history-panel">
          <div className="history-header">
            <h3><i data-lucide="history"></i> Histórico</h3>
            <button className="btn-close-history" onClick={() => document.getElementById('historyPanel').classList.remove('active')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px', borderRadius: '4px', marginLeft: 'auto' }}>
              <i data-lucide="x" style={{ width: 18, height: 18 }}></i>
            </button>
          </div>
          <div id="historyList" className="history-list">
            <p className="history-empty">Carregando histórico...</p>
          </div>
        </div>

        <div className="container">
          <div className="hero">
            <h2>Editor de Fichas de Estudo</h2>
            <p>Edite o código HTML das suas fichas de estudo, visualize a formatação de impressão em tempo real e salve o arquivo final em PDF.</p>
          </div>

          <div className="editor-actions">
            <div className="editor-buttons-row">
              <div className="editor-buttons-group">
                <button className="btn btn-secondary" onClick={() => { if(window.loadSampleToEditor) window.loadSampleToEditor(); setTimeout(() => setCode(document.getElementById('htmlInput').value), 100); }}>
                  <i data-lucide="file-code"></i> Carregar Exemplo
                </button>
                <button className="btn btn-secondary" onClick={() => { if(window.clearEditor) window.clearEditor(); setCode(''); }}>
                  <i data-lucide="trash-2"></i> Limpar
                </button>
              </div>
              <div className="editor-buttons-group">
                <button className="btn btn-primary" onClick={() => window.downloadPDFDirectly && window.downloadPDFDirectly()}>
                  <i data-lucide="download"></i> Baixar PDF
                </button>
                <button className="btn btn-success" onClick={() => window.generateDirectPDF && window.generateDirectPDF()}>
                  <i data-lucide="printer"></i> Imprimir / Salvar
                </button>
              </div>
            </div>

            <div className="controls-group">
              <div className="control-item">
                <label htmlFor="formatSelect" style={{ display: 'block', marginBottom: 5, fontWeight: 500, color: 'var(--text-color)' }}>Formato do Documento</label>
                <select 
                  id="formatSelect" 
                  value={activeFormat}
                  onChange={(e) => selectFormat(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-color)' }}
                >
                  <option value="pdf">Ficha (PDF)</option>
                  <option value="mindmap">Mapa Mental</option>
                </select>
              </div>
              <div className="control-item">
                <label htmlFor="themeSelect" style={{ display: 'block', marginBottom: 5, fontWeight: 500, color: 'var(--text-color)' }}>Tema Visual</label>
                <select 
                  id="themeSelect" 
                  value={activeTheme}
                  onChange={(e) => selectTheme(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-color)' }}
                >
                  <option value="classic">Classic</option>
                  <option value="modern">Modern</option>
                  <option value="dark">Dark</option>
                  <option value="pastel">Pastel</option>
                  <option value="mindmap">Mindmap</option>
                </select>
              </div>
            </div>
          </div>

          <div className="editor-layout">
            <div className="editor-panel" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {/* O textarea legado oculto para o app.js ler e gravar */}
              <textarea 
                id="htmlInput" 
                style={{ display: 'none' }}
                value={code}
                readOnly
              ></textarea>
              
              {/* Snippets Toolbar */}
              <div style={{ display: 'flex', gap: '8px', padding: '8px', backgroundColor: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', marginRight: '5px', fontWeight: 'bold' }}>➕ Blocos Prontos:</span>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<div class="info">\n  <span class="tag">Dica</span> Digite sua dica aqui...\n</div>\n')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>💡 Dica</button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<div class="warn">\n  <span class="tag">Aviso</span> Digite seu aviso aqui...\n</div>\n')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>⚠️ Aviso</button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<table class="lines">\n  <thead>\n    <tr><th>Coluna 1</th><th>Coluna 2</th><th>Coluna 3</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Dado 1</td><td>Dado 2</td><td>Dado 3</td></tr>\n  </tbody>\n</table>\n')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>📊 Tabela</button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<hr style="border: 0; border-top: 2px dashed #ccc; margin: 20px 0;" />\n')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>✂️ Linha</button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<table style="width: 100%; border-spacing: 15px; border-collapse: separate;">\n  <tr>\n    <td style="width: 50%; padding: 20px; background-color: #f8fafc; border-radius: 10px; border: 2px solid #e2e8f0; vertical-align: top;">\n      <h3 style="margin-top: 0; color: #0f172a; border-bottom: 2px solid #cbd5e1; padding-bottom: 5px;">Lado Esquerdo</h3>\n      <p>Escreva o conteúdo do lado esquerdo aqui...</p>\n    </td>\n    <td style="width: 50%; padding: 20px; background-color: #f8fafc; border-radius: 10px; border: 2px solid #e2e8f0; vertical-align: top;">\n      <h3 style="margin-top: 0; color: #0f172a; border-bottom: 2px solid #cbd5e1; padding-bottom: 5px;">Lado Direito</h3>\n      <p>Escreva o conteúdo do lado direito aqui...</p>\n    </td>\n  </tr>\n</table>\n')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>📑 Colunas</button>
              </div>

              {/* Monaco Editor */}
              <div style={{ flex: 1 }}>
                <Editor
                height="100%"
                defaultLanguage="html"
                theme={isDarkMode ? "vs-dark" : "light"}
                value={code}
                onChange={handleEditorChange}
                onMount={handleEditorDidMount}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  wordWrap: 'on',
                  padding: { top: 16 }
                }}
              />
              </div>
            </div>

            <div className="preview-container">
              <div className="preview-header">
                <span>Visualização (Edição Livre A4)</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button onMouseDown={(e) => e.preventDefault()} onClick={() => execIframeCommand('bold')} style={{ padding: '2px 8px', fontWeight: 'bold', cursor: 'pointer', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }} title="Negrito">N</button>
                  <button onMouseDown={(e) => e.preventDefault()} onClick={() => execIframeCommand('italic')} style={{ padding: '2px 8px', fontStyle: 'italic', cursor: 'pointer', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }} title="Itálico">I</button>
                  <button onMouseDown={(e) => e.preventDefault()} onClick={() => execIframeCommand('underline')} style={{ padding: '2px 8px', textDecoration: 'underline', cursor: 'pointer', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }} title="Sublinhado">S</button>
                  <input type="color" onMouseDown={(e) => e.preventDefault()} onChange={(e) => execIframeCommand('foreColor', e.target.value)} title="Cor do Texto" style={{ cursor: 'pointer', width: '24px', height: '24px', padding: 0, border: 'none' }} />
                  <input type="color" onMouseDown={(e) => e.preventDefault()} defaultValue="#ffff00" onChange={(e) => execIframeCommand('hiliteColor', e.target.value)} title="Cor de Fundo" style={{ cursor: 'pointer', width: '24px', height: '24px', padding: 0, border: 'none' }} />
                  <button onMouseDown={(e) => e.preventDefault()} onClick={triggerImageUpload} style={{ padding: '2px 8px', cursor: 'pointer', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }} title="Inserir Imagem">🖼️</button>
                </div>
              </div>
              <iframe id="previewFrame" className="preview-iframe" sandbox="allow-same-origin"></iframe>
            </div>
          </div>
        </div>
      </div>

      {/* OVERLAY DE AUTHENTICAÇÃO */}
      <div id="authOverlay" className="auth-overlay">
        <div className="auth-card fade-in">
          <div className="auth-header">
            <div className="brand-logo">
              <i data-lucide="shield-check" className="icon-brand"></i>
            </div>
            <h1 className="brand-title">PrintWeb</h1>
            <p className="brand-subtitle">Identifique-se para acessar o editor de fichas</p>
          </div>

          <div className="tab-control">
            <button id="tabLogin" type="button" className={`tab-btn ${authTab === 'login' ? 'active' : ''}`} onClick={() => { setAuthTab('login'); if(window.switchTab) window.switchTab('login'); }} style={{ position: 'relative', zIndex: 2 }}>Entrar</button>
            <button id="tabRegister" type="button" className={`tab-btn ${authTab === 'register' ? 'active' : ''}`} onClick={() => { setAuthTab('register'); if(window.switchTab) window.switchTab('register'); }} style={{ position: 'relative', zIndex: 2 }}>Criar Conta</button>
            <div className="tab-indicator" style={{ pointerEvents: 'none' }}></div>
          </div>

          <div className="form-viewport">
            <form id="loginForm" className={`auth-form ${authTab === 'login' ? 'active' : ''}`} onSubmit={(e) => window.handleLogin && window.handleLogin(e)}>
              <div className="input-group">
                <label htmlFor="loginEmail">E-mail</label>
                <div className="input-wrapper">
                  <i data-lucide="mail" className="input-icon"></i>
                  <input type="email" id="loginEmail" placeholder="Digite seu e-mail" required autoComplete="email" />
                </div>
              </div>

              <div className="input-group" style={{ marginBottom: 5 }}>
                <label htmlFor="loginPassword">Senha</label>
                <div className="input-wrapper">
                  <i data-lucide="lock" className="input-icon"></i>
                  <input type="password" id="loginPassword" placeholder="Digite sua senha" required autoComplete="current-password" />
                  <button type="button" className="btn-toggle-password" onClick={() => window.togglePasswordVisibility && window.togglePasswordVisibility('loginPassword')}>
                    <i data-lucide="eye" className="eye-icon"></i>
                  </button>
                </div>
              </div>

              <div style={{ textAlign: 'right', marginTop: -5, marginBottom: 15 }}>
                <a href="#" onClick={(e) => { e.preventDefault(); setAuthTab('forgot'); if(window.switchTab) window.switchTab('forgot'); }} style={{ fontSize: 11.5, color: 'var(--text-muted)', borderBottom: 'none' }}>Esqueci minha senha</a>
              </div>

              <button type="submit" id="btnLoginSubmit" className="btn btn-primary" style={{ marginTop: 10, width: '100%' }}>
                <span>Acessar Painel</span>
                <i data-lucide="arrow-right"></i>
              </button>
            </form>

            <form id="registerForm" className={`auth-form ${authTab === 'register' ? 'active' : ''}`} onSubmit={(e) => window.handleRegister && window.handleRegister(e)}>
              <div className="input-group">
                <label htmlFor="registerUsername">Nome de Usuário</label>
                <div className="input-wrapper">
                  <i data-lucide="user" className="input-icon"></i>
                  <input type="text" id="registerUsername" placeholder="Escolha um nome de usuário" required autoComplete="username" />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="registerEmail">E-mail</label>
                <div className="input-wrapper">
                  <i data-lucide="mail" className="input-icon"></i>
                  <input type="email" id="registerEmail" placeholder="Digite seu e-mail" required autoComplete="email" />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="registerPassword">Senha</label>
                <div className="input-wrapper">
                  <i data-lucide="lock" className="input-icon"></i>
                  <input type="password" id="registerPassword" placeholder="Mínimo de 8 caracteres" required autoComplete="new-password" />
                  <button type="button" className="btn-toggle-password" onClick={() => window.togglePasswordVisibility && window.togglePasswordVisibility('registerPassword')}>
                    <i data-lucide="eye" className="eye-icon"></i>
                  </button>
                </div>
                <div className="password-strength">
                  <div className="strength-bar"><div className="strength-fill" id="strengthFill"></div></div>
                  <span id="strengthText">Segurança da senha</span>
                </div>
              </div>

              <button type="submit" id="btnRegisterSubmit" className="btn btn-success" style={{ marginTop: 10, width: '100%' }}>
                <span>Criar Conta</span>
                <i data-lucide="user-plus"></i>
              </button>
            </form>
            <form id="forgotForm" className={`auth-form ${authTab === 'forgot' ? 'active' : ''}`} onSubmit={(e) => window.handleForgotPasswordSubmit && window.handleForgotPasswordSubmit(e)}>
              <div id="forgotStep1" style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%' }}>
                <div className="input-group">
                  <label htmlFor="forgotEmail">E-mail Cadastrado</label>
                  <div className="input-wrapper">
                    <i data-lucide="mail" className="input-icon"></i>
                    <input type="email" id="forgotEmail" placeholder="Digite seu e-mail cadastrado" required autoComplete="email" />
                  </div>
                </div>
                <button type="button" id="btnRequestCode" className="btn btn-primary" onClick={(e) => window.handleRequestCode && window.handleRequestCode(e)} style={{ width: '100%', marginTop: 5 }}>
                  <span>Enviar Código de Verificação</span>
                  <i data-lucide="send"></i>
                </button>
              </div>

              <div id="forgotStep2" style={{ display: 'none', flexDirection: 'column', gap: 16, width: '100%' }}>
                <div className="info" style={{ margin: '0 0 10px 0', padding: 10, borderRadius: 6, fontSize: 11.5, borderLeftWidth: 3, background: 'rgba(99, 102, 241, 0.1)', borderLeftColor: 'var(--primary-light)', color: '#ffffff' }}>
                  <span className="tag" style={{ padding: '2px 4px', marginRight: 6, background: 'var(--primary-light)', color: '#0b0f19' }}>Info</span>
                  Enviamos um código de 6 dígitos para seu e-mail.
                </div>

                <div className="input-group">
                  <label htmlFor="forgotCode">Código de 6 Dígitos</label>
                  <div className="input-wrapper">
                    <i data-lucide="hash" className="input-icon"></i>
                    <input type="text" id="forgotCode" placeholder="Digite o código recebido" maxLength="6" pattern="[A-Za-z0-9]{6}" autoComplete="one-time-code" />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="forgotNewPassword">Nova Senha</label>
                  <div className="input-wrapper">
                    <i data-lucide="lock" className="input-icon"></i>
                    <input type="password" id="forgotNewPassword" placeholder="Mínimo de 8 caracteres" autoComplete="new-password" />
                    <button type="button" className="btn-toggle-password" onClick={() => window.togglePasswordVisibility && window.togglePasswordVisibility('forgotNewPassword')}>
                      <i data-lucide="eye" className="eye-icon"></i>
                    </button>
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="forgotConfirmPassword">Confirmar Nova Senha</label>
                  <div className="input-wrapper">
                    <i data-lucide="lock" className="input-icon"></i>
                    <input type="password" id="forgotConfirmPassword" placeholder="Confirme a nova senha" autoComplete="new-password" />
                    <button type="button" className="btn-toggle-password" onClick={() => window.togglePasswordVisibility && window.togglePasswordVisibility('forgotConfirmPassword')}>
                      <i data-lucide="eye" className="eye-icon"></i>
                    </button>
                  </div>
                </div>

                <button type="submit" id="btnForgotSubmit" className="btn btn-success" style={{ width: '100%' }}>
                  <span>Confirmar Redefinição</span>
                  <i data-lucide="check"></i>
                </button>
              </div>

              <button type="button" className="btn btn-secondary" onClick={() => { if(window.resetForgotFormSteps) window.resetForgotFormSteps(); setAuthTab('login'); if(window.switchTab) window.switchTab('login'); }} style={{ marginTop: 10, width: '100%' }}>
                Voltar para o Login
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* MODAL COMO USAR */}
      <div id="howToUseModal" className="modal-overlay" onClick={() => window.closeHowToUseModal && window.closeHowToUseModal()}>
        <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
          <h4 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <i data-lucide="help-circle" style={{ color: 'var(--primary-light)' }}></i>
            Como Usar o PrintWeb
          </h4>
          <div className="modal-body" style={{ color: 'var(--text-main)', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ background: 'var(--primary-light)', color: '#0b0f19', fontWeight: 'bold', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13 }}>1</span>
              <p style={{ margin: 0, fontSize: 13 }}>Vá no botão <strong>"Instruções do Prompt"</strong> no topo da página e clique em <strong>"Copiar Prompt"</strong> para obter as diretrizes de IA.</p>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ background: 'var(--primary-light)', color: '#0b0f19', fontWeight: 'bold', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13 }}>2</span>
              <p style={{ margin: 0, fontSize: 13 }}>Abra o chat da sua Inteligência Artificial favorita na conversa onde está o assunto ou resumo que deseja transformar em PDF.</p>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ background: 'var(--primary-light)', color: '#0b0f19', fontWeight: 'bold', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13 }}>3</span>
              <p style={{ margin: 0, fontSize: 13 }}>Cole o prompt copiado e envie. Aguarde a IA concluir a geração do código da sua ficha.</p>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ background: 'var(--primary-light)', color: '#0b0f19', fontWeight: 'bold', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13 }}>4</span>
              <p style={{ margin: 0, fontSize: 13 }}>Copie o código gerado pela IA, cole no <strong>campo inicial do editor</strong> e a sua ficha de estudos em PDF será criada automaticamente!</p>
            </div>
          </div>
          <div className="modal-footer" style={{ marginTop: 10, paddingTop: 15, borderTop: '1px solid var(--border-color)' }}>
            <button className="btn btn-primary" onClick={() => window.closeHowToUseModal && window.closeHowToUseModal()} style={{ width: '100%' }}>Entendi!</button>
          </div>
        </div>
      </div>

      {/* MODAL DO PROMPT MESTRE */}
      <div id="promptModal" className="modal-overlay" onClick={() => window.closePromptModal && window.closePromptModal()}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <h4 className="modal-title">Instruções do Prompt</h4>
          <div className="modal-body">
            <p style={{ marginBottom: 12, color: 'var(--text-main)' }}>Copie o prompt estruturado abaixo para gerar novas fichas de estudo diretamente formatadas para o visualizador do sistema:</p>
            <textarea id="promptTextarea" readOnly className="form-control" style={{ width: '100%', boxSizing: 'border-box', height: 250, fontFamily: 'monospace', fontSize: 11, background: 'var(--bg-input)', color: 'var(--text-muted)', borderColor: 'var(--border-color)', resize: 'none' }}></textarea>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => window.closePromptModal && window.closePromptModal()}>Fechar</button>
            <button className="btn btn-primary" onClick={() => window.copyPromptText && window.copyPromptText()}>📋 Copiar Prompt</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
