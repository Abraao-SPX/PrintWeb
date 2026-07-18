/* ==========================================================================
   LÓGICA DO FRONT-END - FÁBRICA DE PDFs COM AUTENTICAÇÃO INTEGRADA
   ========================================================================== */

// 1. CONSTANTES E ESTADOS GLOBAIS
if (typeof lucide === 'undefined') {
  window.lucide = {
    createIcons: () => console.warn('Lucide não foi carregado corretamente.')
  };
}
const THEME_CONFIGS = {
  classic: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para ser convertido em PDF pelo wkhtmltopdf.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS:
Use exatamente a estrutura HTML e CSS do tema clássico.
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
</head>
<body>

  <!-- Insira o conteúdo estruturado aqui -->

</body>
</html>

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.

Aqui está o assunto/conteúdo que você deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÇÕES OU ASSUNTO AQUI]`,
    css: `body {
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
    .pagebreak { page-break-before: always; clear: both; }`
  },
  minimalist: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para ser convertido em PDF.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA MINIMALISTA):
Use a estrutura HTML com design limpo, moderno e minimalista.
- Cor Principal (Slate): #0f172a (use para h1, h2, h3, cabeçalhos de tabela).
- Cor de Destaque (Teal): #0d9488 (use para a linha debaixo do h1, borda esquerda do h2, links e tags de info).
- Fundo do código: #f8fafc.
- Tipografia moderna sem serifa (Outfit, Inter).
- Tamanho da fonte do body: 10.5pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>Título do Documento</h1> (Apenas um por documento).
- <h2>X · Título da Seção</h2> (Sempre numerado, ex: "1 · Introdução", "2 · Prática").
- <h3>Subtítulo</h3> (Sem borda lateral).
- <p>Parágrafos normais, justificados.</p>
- <code>comando</code> para trechos curtos.
- <div class="pagebreak"></div> para quebras de página.

3. CAIXAS DE DESTAQUE (Formatadas com bordas finas e fundos suaves):
- Informação/Dica (Teal): <div class="info"><span class="tag">Dica</span>Seu texto</div>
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
- <span class="k">palavra-chave</span> (ex: const, function, return, let, class, if, import, etc.)
- <span class="s">"texto/string"</span> (para strings)
- <span class="c">// comentário</span> (para comentário)
- <span class="f">nomeFuncao</span> (para chamadas de função)
- <span class="n">123</span> (para números)

HTML BASE QUE VOCÊ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
</head>
<body>

  <!-- Insira o conteúdo estruturado aqui -->

</body>
</html>

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.

Aqui está o assunto/conteúdo que você deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÇÕES OU ASSUNTO AQUI]`,
    css: `body {
      font-family: 'Outfit', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 10.5pt;
      line-height: 1.6;
      color: #334155;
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
        box-shadow: 0 1px 10px rgba(0, 0, 0, 0.04);
        border-radius: 6px;
        border: 1px solid #e2e8f0;
        background-color: #ffffff;
      }
      html { background-color: #f8fafc; }
    }
    h1 {
      font-size: 20pt;
      color: #0f172a;
      border-bottom: 2px solid #0d9488;
      padding-bottom: 8px;
      margin-top: 0;
      margin-bottom: 16pt;
      font-weight: 700;
      letter-spacing: -0.3px;
      break-after: avoid;
      page-break-after: avoid;
    }
    h2 {
      font-size: 13.5pt;
      color: #0f172a;
      margin-top: 20pt;
      margin-bottom: 10pt;
      border-left: 3px solid #0d9488;
      padding-left: 10px;
      font-weight: 600;
      letter-spacing: -0.2px;
      break-after: avoid;
      page-break-after: avoid;
    }
    h3 {
      font-size: 11pt;
      color: #0f172a;
      margin-top: 16pt;
      margin-bottom: 6pt;
      font-weight: 600;
      break-after: avoid;
      page-break-after: avoid;
    }
    p { 
      margin-top: 0; 
      margin-bottom: 10pt; 
      text-align: justify; 
      orphans: 3;
      widows: 3;
    }
    strong { color: #0f172a; }
    a { color: #0d9488; text-decoration: none; font-weight: 600; border-bottom: 1px solid #0d9488; }
    code {
      font-family: Consolas, "Liberation Mono", Menlo, Courier, monospace;
      background-color: #f8fafc;
      color: #0f172a;
      padding: 2px 4px;
      border-radius: 3px;
      font-size: 9pt;
      border: 1px solid #e2e8f0;
    }
    .info, .what, .warn, .crit {
      padding: 12px 16px;
      margin: 14pt 0;
      border-radius: 4px;
      border-left: 4px solid;
      font-size: 9.5pt;
      line-height: 1.5;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info { border-color: #0d9488; background-color: #f0fdfa; }
    .info .tag { background-color: #0d9488; color: #ffffff; }
    .what { border-color: #059669; background-color: #ecfdf5; }
    .what .tag { background-color: #059669; color: #ffffff; }
    .warn { border-color: #d97706; background-color: #fffbeb; }
    .warn .tag { background-color: #d97706; color: #ffffff; }
    .crit { border-color: #dc2626; background-color: #fef2f2; }
    .crit .tag { background-color: #dc2626; color: #ffffff; }
    .tag {
      display: inline-block;
      padding: 2px 6px;
      font-size: 7pt;
      font-weight: bold;
      border-radius: 3px;
      margin-right: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      vertical-align: middle;
    }
    .codewrap {
      margin: 14pt 0;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      overflow: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .codelabel {
      display: block;
      background-color: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 6px 12px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 8pt;
      font-weight: 600;
      color: #64748b;
    }
    pre { background: #f8fafc; margin: 0; padding: 12px; overflow-x: auto; }
    pre code {
      background: transparent;
      padding: 0;
      border: none;
      color: #334155;
      font-family: Consolas, "Liberation Mono", Menlo, Courier, monospace;
      font-size: 9pt;
      white-space: pre;
    }
    .k { color: #0d9488; font-weight: bold; }
    .s { color: #0f172a; }
    .c { color: #64748b; font-style: italic; }
    .f { color: #0f172a; font-weight: bold; }
    .n { color: #0f172a; }
    table.lines { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 14pt 0; 
      break-inside: avoid;
      page-break-inside: avoid;
    }
    table.lines th {
      background-color: #0f172a;
      color: #ffffff;
      text-align: left;
      padding: 8px 10px;
      font-size: 9pt;
      font-weight: 500;
      border: 1px solid #0f172a;
    }
    table.lines td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 9pt; vertical-align: top; }
    table.lines tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    table.lines tr:nth-child(even) { background-color: #f8fafc; }
    .code-cell { font-family: Consolas, "Liberation Mono", Menlo, Courier, monospace; color: #0d9488; font-size: 8.5pt; white-space: pre; }
    .pagebreak { page-break-before: always; clear: both; }`
  },
  executive: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para ser convertido em PDF.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA EXECUTIVO):
Use a estrutura HTML com design corporativo e editorial clássico.
- Cor Principal (Borgonha): #581c20 (use para h1, h2, h3, cabeçalhos de tabela, e tags de destaque).
- Cor de Destaque (Cinza Escuro): #6b7280 (use para bordas e links).
- Fundo do código: #f9fafb.
- Tipografia: Serifada clássica e formal (Georgia, Times New Roman).
- Tamanho da fonte do body: 11pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>Título do Documento</h1> (Apenas um por documento, centralizado).
- <h2>X · Título da Seção</h2> (Sempre numerado, ex: "1 · Introdução", "2 · Prática").
- <h3>Subtítulo</h3> (Itálico).
- <p>Parágrafos normais com recuo no início da linha (text-indent).</p>
- <code>comando</code> para trechos curtos.
- <div class="pagebreak"></div> para quebras de página.

3. CAIXAS DE DESTAQUE:
- Informação/Dica (Borgonha): <div class="info"><span class="tag">Dica</span>Seu texto</div>
- Sucesso/Explicação (Cinza): <div class="what"><span class="tag">Importante</span>Seu texto</div>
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
- <span class="k">palavra-chave</span>
- <span class="s">"texto/string"</span>
- <span class="c">// comentário</span>
- <span class="f">nomeFuncao</span>
- <span class="n">123</span>

HTML BASE QUE VOCÊ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
</head>
<body>

  <!-- Insira o conteúdo estruturado aqui -->

</body>
</html>

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.

Aqui está o assunto/conteúdo que você deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÇÕES OU ASSUNTO AQUI]`,
    css: `body {
      font-family: 'Times New Roman', Times, Georgia, serif;
      font-size: 11pt;
      line-height: 1.6;
      color: #1f2937;
      margin: 0;
      padding: 35px;
      background-color: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 820px;
        margin: 20px auto;
        padding: 35px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        border-radius: 4px;
        border: 1px solid #d1d5db;
        background-color: #ffffff;
      }
      html { background-color: #f3f4f6; }
    }
    h1 {
      font-family: Georgia, serif;
      font-size: 24pt;
      color: #581c20;
      border-bottom: 3px double #581c20;
      padding-bottom: 8px;
      margin-top: 0;
      margin-bottom: 20pt;
      font-weight: 700;
      letter-spacing: -0.5px;
      break-after: avoid;
      page-break-after: avoid;
      text-align: center;
    }
    h2 {
      font-family: Georgia, serif;
      font-size: 15pt;
      color: #581c20;
      margin-top: 24pt;
      margin-bottom: 12pt;
      border-bottom: 1px solid #581c20;
      padding-bottom: 4px;
      font-weight: 700;
      break-after: avoid;
      page-break-after: avoid;
    }
    h3 {
      font-family: Georgia, serif;
      font-size: 12pt;
      color: #1f2937;
      margin-top: 18pt;
      margin-bottom: 8pt;
      font-weight: 600;
      font-style: italic;
      break-after: avoid;
      page-break-after: avoid;
    }
    p { 
      margin-top: 0; 
      margin-bottom: 12pt; 
      text-align: justify; 
      text-indent: 0.5in;
      orphans: 3;
      widows: 3;
    }
    strong { color: #581c20; }
    a { color: #581c20; text-decoration: none; font-weight: 600; border-bottom: 1px solid #581c20; }
    code {
      font-family: 'Courier New', Courier, monospace;
      background-color: #f9fafb;
      color: #581c20;
      padding: 1px 4px;
      border-radius: 2px;
      font-size: 9.5pt;
      border: 1px solid #e5e7eb;
    }
    .info, .what, .warn, .crit {
      padding: 12px 16px;
      margin: 16pt 0;
      border-radius: 4px;
      border-left: 4px solid;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 9.5pt;
      line-height: 1.5;
      break-inside: avoid;
      page-break-inside: avoid;
      text-indent: 0;
    }
    .info { border-color: #581c20; background-color: #fdf2f2; }
    .info .tag { background-color: #581c20; color: #ffffff; }
    .what { border-color: #374151; background-color: #f3f4f6; }
    .what .tag { background-color: #374151; color: #ffffff; }
    .warn { border-color: #b45309; background-color: #fffbeb; }
    .warn .tag { background-color: #b45309; color: #ffffff; }
    .crit { border-color: #b91c1c; background-color: #fef2f2; }
    .crit .tag { background-color: #b91c1c; color: #ffffff; }
    .tag {
      display: inline-block;
      padding: 2px 6px;
      font-size: 7.5pt;
      font-weight: bold;
      border-radius: 2px;
      margin-right: 10px;
      text-transform: uppercase;
      vertical-align: middle;
    }
    .codewrap {
      margin: 16pt 0;
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .codelabel {
      display: block;
      background-color: #f3f4f6;
      border-bottom: 1px solid #e5e7eb;
      padding: 6px 12px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 8pt;
      font-weight: 600;
      color: #4b5563;
    }
    pre { background: #f9fafb; margin: 0; padding: 12px; overflow-x: auto; }
    pre code {
      background: transparent;
      padding: 0;
      border: none;
      color: #1f2937;
      font-family: 'Courier New', Courier, monospace;
      font-size: 9.5pt;
      white-space: pre;
    }
    .k { color: #581c20; font-weight: bold; }
    .s { color: #032f62; }
    .c { color: #6b7280; font-style: italic; }
    .f { color: #111827; font-weight: bold; }
    .n { color: #111827; }
    table.lines { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 16pt 0; 
      break-inside: avoid;
      page-break-inside: avoid;
    }
    table.lines th {
      background-color: #581c20;
      color: #ffffff;
      text-align: left;
      padding: 8px 12px;
      font-family: Georgia, serif;
      font-size: 9.5pt;
      font-weight: 600;
      border: 1px solid #581c20;
    }
    table.lines td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 9.5pt; vertical-align: top; }
    table.lines tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    table.lines tr:nth-child(even) { background-color: #f9fafb; }
    .code-cell { font-family: 'Courier New', Courier, monospace; color: #581c20; font-size: 9pt; white-space: pre; }
    .pagebreak { page-break-before: always; clear: both; }`
  },
  notebook: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para ser convertido em PDF pelo wkhtmltopdf.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA CADERNO PAUTADO):
Use a estrutura HTML com design informal de caderno pautado (linhas de fundo).
- Cor Principal (Azul de Caneta): #1d4ed8 (use para h2, h3, cabeçalhos de tabela).
- Título principal: #0f172a.
- Texto normal: #1e3a8a (azul escuro de caneta esferográfica).
- Fundo da folha: Papel pautado branco com linhas azuis horizontais finas (#e2e8f0) a cada 24px e uma linha de margem vermelha vertical à esquerda (#f87171) a 80px da borda.
- Tamanho da fonte do body: 11pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>Título do Documento</h1> (Apenas um por documento).
- <h2>X · Título da Seção</h2> (Sempre numerado, ex: "1 · Introdução", "2 · Prática").
- <h3>Subtítulo</h3> (Sublinhado).
- <p>Parágrafos normais, justificados, posicionados à direita da margem vermelha.</p>
- <code>comando</code> para pequenos trechos de código.
- <div class="pagebreak"></div> para forçar quebras de página.

3. CAIXAS DE DESTAQUE (Post-it / Sticky Notes):
Estilizadas como post-its de anotação colados sobre a folha, levemente inclinados e com sombras suaves.
- Informação/Dica (Amarelo Post-it): <div class="info"><span class="tag">Dica</span>Seu texto</div>
- Sucesso/Explicação (Verde Post-it): <div class="what"><span class="tag">Importante</span>Seu texto</div>
- Atenção/Cuidado (Laranja Post-it): <div class="warn"><span class="tag">Atenção</span>Seu texto</div>
- Alerta Crítico (Vermelho Post-it): <div class="crit"><span class="tag">Cuidado</span>Seu texto</div>

4. TABELAS (Classe "lines"):
Use para listar termos, comandos ou rotas.
<table class="lines">
  <thead>
    <tr><th>Coluna 1</th><th>Coluna 2</th></tr>
  </thead>
  <tbody>
    <tr><td>texto_codigo</td><td>Descrição</td></tr>
  </tbody>
</table>

5. BLOCOS DE CÓDIGO (Syntax Highlighting Manual):
Sempre envolva blocos de código com a classe "codewrap". Pinte os elementos do código manualmente usando:
- <span class="k">palavra-chave</span> (ex: const, function, return, let, class, if, import, etc.)
- <span class="s">"texto/string"</span>
- <span class="c">// comentário</span>

HTML BASE QUE VOCÊ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
</head>
<body>

  <!-- Insira o conteúdo estruturado aqui -->

</body>
</html>

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.

Aqui está o assunto/conteúdo que você deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÇÕES OU ASSUNTO AQUI]`,
    css: `body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 11pt;
      line-height: 24px;
      color: #1e3a8a;
      margin: 0;
      padding: 30px 30px 30px 100px;
      background-color: #ffffff;
      background-image: linear-gradient(#e2e8f0 1px, transparent 1px);
      background-size: 100% 24px;
      position: relative;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body::before {
      content: '';
      position: absolute;
      top: 0;
      left: 80px;
      width: 2px;
      height: 100%;
      background-color: #f87171;
      z-index: 10;
    }
    @media screen {
      body {
        max-width: 820px;
        margin: 20px auto;
        padding: 30px 30px 30px 100px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border-radius: 8px;
        border: 1px solid #e1e4e8;
      }
      html { background-color: #f1f5f9; }
    }
    h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 24pt;
      color: #0f172a;
      margin-top: 0;
      margin-bottom: 24px;
      font-weight: 800;
      border-bottom: 2px dashed #3b82f6;
      padding-bottom: 6px;
    }
    h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 16pt;
      color: #1d4ed8;
      margin-top: 48px;
      margin-bottom: 24px;
      font-weight: 700;
    }
    h3 {
      font-size: 12pt;
      color: #1e40af;
      margin-top: 24px;
      margin-bottom: 12px;
      font-weight: 600;
      text-decoration: underline;
    }
    p { 
      margin-top: 0; 
      margin-bottom: 24px; 
      text-align: justify;
    }
    strong { color: #0f172a; }
    a { color: #2563eb; text-decoration: underline; }
    code {
      font-family: Consolas, monospace;
      background-color: #f1f5f9;
      color: #b91c1c;
      padding: 1px 4px;
      border-radius: 4px;
      font-size: 9.5pt;
    }
    .info, .what, .warn, .crit {
      padding: 20px;
      margin: 24px 0;
      border-radius: 4px;
      border: 1px solid rgba(0,0,0,0.08);
      font-size: 10pt;
      box-shadow: 2px 5px 10px rgba(0, 0, 0, 0.06);
      transform: rotate(-1deg);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info { background-color: #fef08a; border-left: 5px solid #eab308; color: #854d0e; }
    .info .tag { background-color: #eab308; color: #ffffff; }
    .what { background-color: #bbf7d0; border-left: 5px solid #22c55e; color: #166534; transform: rotate(1deg); }
    .what .tag { background-color: #22c55e; color: #ffffff; }
    .warn { background-color: #fed7aa; border-left: 5px solid #f97316; color: #9a3412; }
    .warn .tag { background-color: #f97316; color: #ffffff; }
    .crit { background-color: #fecaca; border-left: 5px solid #ef4444; color: #991b1b; transform: rotate(1.5deg); }
    .crit .tag { background-color: #ef4444; color: #ffffff; }
    .tag {
      display: inline-block;
      padding: 2px 6px;
      font-size: 7.5pt;
      font-weight: bold;
      border-radius: 2px;
      margin-right: 12px;
      text-transform: uppercase;
      vertical-align: middle;
    }
    .codewrap {
      margin: 24px 0;
      border: 1px dashed #cbd5e1;
      border-radius: 6px;
      background: #f8fafc;
      overflow: hidden;
    }
    .codelabel {
      display: block;
      background-color: #f1f5f9;
      border-bottom: 1px dashed #cbd5e1;
      padding: 6px 14px;
      font-size: 8.5pt;
      color: #475569;
    }
    pre { background: transparent; margin: 0; padding: 14px; }
    pre code {
      color: #334155;
      font-family: Consolas, monospace;
      font-size: 9.5pt;
    }
    table.lines { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 24px 0;
    }
    table.lines th {
      background-color: #f1f5f9;
      color: #1e3a8a;
      text-align: left;
      padding: 8px 12px;
      font-size: 9.5pt;
      border-bottom: 2px solid #cbd5e1;
    }
    table.lines td { padding: 8px 12px; border-bottom: 1px dashed #e2e8f0; font-size: 9.5pt; }
    .pagebreak { page-break-before: always; clear: both; }`
  },
  timeline: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para ser convertido em PDF pelo wkhtmltopdf.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA LINHA DO TEMPO / TIMELINE):
Use a estrutura HTML com design de linha do tempo cronológica.
- Uma linha vertical cinza (#e2e8f0) percorre a página do topo ao fundo a 45px da margem esquerda.
- Os títulos de seção (h2) atuam como marcos (milestones) da linha do tempo, com uma bolinha azul/índigo (#4f46e5) desenhada diretamente em cima da linha vertical.
- Cor Principal (Índigo): #4f46e5 (use para h2, tags e links).
- Cor do Texto: #334155.
- Tamanho da fonte do body: 10.5pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>Título do Documento</h1> (Apenas um por documento, posicionado com um emoji de alfinete '📌' no marco inicial).
- <h2>X · Título da Seção</h2> (Sempre numerado, ex: "1 · Introdução", "2 · Prática").
- <h3>Subtítulo</h3>
- <p>Parágrafos normais, justificados, posicionados à direita da linha do tempo.</p>
- <code>comando</code> para pequenos trechos de código.
- <div class="pagebreak"></div> para quebras de página.

3. CAIXAS DE DESTAQUE:
Estilizadas com bordas esquerdas coloridas e fundos translúcidos muito limpos.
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
    <tr><td>texto_codigo</td><td>Descrição</td></tr>
  </tbody>
</table>

5. BLOCOS DE CÓDIGO (Syntax Highlighting Manual):
Sempre envolva blocos de código com a classe "codewrap". Pinte os elementos do código manualmente usando:
- <span class="k">palavra-chave</span>
- <span class="s">"texto/string"</span>
- <span class="c">// comentário</span>

HTML BASE QUE VOCÊ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
</head>
<body>

  <!-- Insira o conteúdo estruturado aqui -->

</body>
</html>

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.

Aqui está o assunto/conteúdo que você deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÇÕES OU ASSUNTO AQUI]`,
    css: `body {
      font-family: 'Inter', -apple-system, sans-serif;
      font-size: 10.5pt;
      line-height: 1.6;
      color: #334155;
      margin: 0;
      padding: 30px 30px 30px 80px;
      background-color: #ffffff;
      position: relative;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body::before {
      content: '';
      position: absolute;
      top: 0;
      left: 45px;
      width: 4px;
      height: 100%;
      background-color: #e2e8f0;
      z-index: 1;
    }
    @media screen {
      body {
        max-width: 820px;
        margin: 20px auto;
        padding: 30px 30px 30px 80px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border-radius: 8px;
        border: 1px solid #e1e4e8;
      }
      html { background-color: #f8fafc; }
    }
    h1 {
      font-size: 24pt;
      color: #1e293b;
      margin-top: 0;
      margin-bottom: 30px;
      font-weight: 800;
      position: relative;
    }
    h1::before {
      content: '📌';
      position: absolute;
      left: -53px;
      font-size: 18pt;
      z-index: 10;
    }
    h2 {
      font-size: 14pt;
      color: #4f46e5;
      margin-top: 36px;
      margin-bottom: 16px;
      font-weight: 700;
      position: relative;
      break-after: avoid;
    }
    h2::before {
      content: '';
      position: absolute;
      left: -42px;
      top: 4px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background-color: #4f46e5;
      border: 3px solid #ffffff;
      box-shadow: 0 0 0 3px #4f46e5;
      z-index: 10;
    }
    h3 {
      font-size: 11.5pt;
      color: #1e293b;
      margin-top: 18px;
      margin-bottom: 8px;
      font-weight: 600;
    }
    p { 
      margin-top: 0; 
      margin-bottom: 12pt; 
      text-align: justify; 
    }
    strong { color: #1e293b; }
    a { color: #4f46e5; text-decoration: none; border-bottom: 1.5px solid #818cf8; }
    code {
      font-family: Consolas, monospace;
      background-color: #f1f5f9;
      color: #4f46e5;
      padding: 2px 4px;
      border-radius: 4px;
      font-size: 9pt;
    }
    .info, .what, .warn, .crit {
      padding: 12px 16px;
      margin: 16pt 0;
      border-radius: 6px;
      border: 1px solid #e2e8f0;
      font-size: 9.5pt;
      break-inside: avoid;
    }
    .info { border-left: 4px solid #3b82f6; background-color: #eff6ff; }
    .info .tag { background-color: #3b82f6; color: #ffffff; }
    .what { border-left: 4px solid #10b981; background-color: #ecfdf5; }
    .what .tag { background-color: #10b981; color: #ffffff; }
    .warn { border-left: 4px solid #f59e0b; background-color: #fffbeb; }
    .warn .tag { background-color: #f59e0b; color: #ffffff; }
    .crit { border-left: 4px solid #ef4444; background-color: #fef2f2; }
    .crit .tag { background-color: #ef4444; color: #ffffff; }
    .tag {
      display: inline-block;
      padding: 2px 6px;
      font-size: 7.5pt;
      font-weight: bold;
      border-radius: 4px;
      margin-right: 10px;
      text-transform: uppercase;
      vertical-align: middle;
    }
    .codewrap {
      margin: 16pt 0;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.02);
    }
    .codelabel {
      display: block;
      background-color: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 8px 14px;
      font-size: 8.5pt;
      font-weight: 600;
      color: #64748b;
    }
    pre { background: #f8fafc; margin: 0; padding: 14px; }
    pre code {
      color: #334155;
      font-size: 9pt;
    }
    .k { color: #4f46e5; font-weight: bold; }
    .s { color: #0d9488; }
    .c { color: #94a3b8; }
    table.lines { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 16pt 0; 
    }
    table.lines th {
      background-color: #f8fafc;
      color: #475569;
      text-align: left;
      padding: 10px 12px;
      font-size: 9pt;
      border-bottom: 2px solid #e2e8f0;
    }
    table.lines td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 9pt; }
    table.lines tr:nth-child(even) { background-color: #f8fafc; }
    .pagebreak { page-break-before: always; clear: both; }`
  },
  mindmap: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo estruturado em forma de Mapa Mental, pronto para ser convertido em PDF pelo wkhtmltopdf.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA MAPA MENTAL):
Use exatamente a estrutura HTML em colunas para simular um mapa mental físico.
- Um contêiner geral: <div class="mindmap-container">
- Coluna da esquerda: <div class="mindmap-column column-left"> contendo 2 a 3 nós (<div class="mindmap-node node-pink">, <div class="mindmap-node node-green"> ou <div class="mindmap-node node-purple">).
- Nó central: <div class="mindmap-center"><div class="center-icon">💡</div><h1>TÍTULO CENTRAL</h1></div>
- Coluna da direita: <div class="mindmap-column column-right"> contendo 2 a 3 nós (<div class="mindmap-node node-orange">, <div class="mindmap-node node-blue"> ou <div class="mindmap-node node-yellow">).

2. CLASSES DE CORES DOS RAMOS (.mindmap-node):
Adicione classes de cores variadas às caixas dos ramos para melhor visualização:
- node-pink (Rosa pastel)
- node-green (Verde pastel)
- node-orange (Laranja pastel)
- node-blue (Azul pastel)
- node-purple (Roxo pastel)
- node-yellow (Amarelo pastel)

3. ELEMENTOS PERMITIDOS NO HTML:
- Cada nó (ramificação) deve ter um título curto <h2> e um parágrafo descritivo <p> explicativo ou com tópicos simples.
- Use emojis nos títulos dos ramos para torná-los visuais e intuitivos.
- <div class="pagebreak"></div> para quebras de página caso o mapa mental precise de uma nova página (folha A4) para continuar outro assunto.

HTML BASE QUE VOCÊ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Mapa Mental de Estudo</title>
</head>
<body>

  <!-- Insira a estrutura do mapa mental aqui -->

</body>
</html>

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.

Aqui está o assunto/conteúdo que você deve estruturar e preencher dentro do HTML em formato de Mapa Mental:

[COLE SUAS ANOTAÇÕES OU ASSUNTO AQUI]`,
    css: `@page {
      size: A4 landscape;
      margin: 10mm;
    }
    body {
      font-family: 'Outfit', 'Inter', -apple-system, sans-serif;
      font-size: 10pt;
      line-height: 1.4;
      color: #1e293b;
      margin: 0;
      padding: 0;
      background-color: #fdfdfb;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 1120px;
        margin: 20px auto;
        padding: 20px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border-radius: 8px;
        border: 1px solid #e1e4e8;
        background-color: #fdfdfb;
      }
      html { background-color: #f8fafc; }
    }
    .mindmap-container {
      display: flex;
      align-items: stretch;
      justify-content: space-between;
      height: 670px;
      position: relative;
      padding: 20px 0;
      box-sizing: border-box;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .mindmap-column {
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      width: 35%;
      height: 100%;
      box-sizing: border-box;
      z-index: 2;
    }
    .mindmap-center {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 22%;
      background-color: #ffe69c;
      border: 3px solid #1e293b;
      box-shadow: 5px 5px 0px #1e293b;
      border-radius: 12px;
      padding: 16px 8px;
      text-align: center;
      z-index: 10;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
    }
    .mindmap-center .center-icon {
      font-size: 24pt;
      margin-bottom: 4px;
    }
    .mindmap-center h1 {
      font-size: 12pt;
      margin: 0;
      font-weight: 800;
      color: #1e293b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      line-height: 1.2;
    }
    .mindmap-node {
      background-color: #ffffff;
      border: 2px solid #1e293b;
      box-shadow: 4px 4px 0px #1e293b;
      border-radius: 8px;
      padding: 10px 14px;
      position: relative;
      max-height: 290px;
      overflow: hidden;
      box-sizing: border-box;
    }
    .mindmap-node h2 {
      font-size: 9.5pt;
      margin: 0 0 4px 0;
      font-weight: 700;
      color: #1e293b;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }
    .mindmap-node p {
      font-size: 8pt;
      margin: 0 0 6px 0;
      line-height: 1.35;
      color: #334155;
    }
    .mindmap-node p:last-child {
      margin-bottom: 0;
    }
    .node-pink { background-color: #ffdce0; }
    .node-green { background-color: #d1f7d6; }
    .node-orange { background-color: #ffe6cc; }
    .node-blue { background-color: #d0ebff; }
    .node-purple { background-color: #ebd9fc; }
    .node-yellow { background-color: #fff9db; }
    
    /* Adaptando elementos internos nos nós do mapa mental */
    .mindmap-node ul, .mindmap-node ol {
      margin: 6px 0;
      padding-left: 16px;
      font-size: 7.5pt;
    }
    .mindmap-node li {
      margin-bottom: 2px;
    }
    .mindmap-node table {
      width: 100% !important;
      border-collapse: collapse;
      margin: 6px 0;
      font-size: 7pt !important;
      table-layout: auto !important;
      word-wrap: break-word !important;
    }
    .mindmap-node table th, .mindmap-node table td {
      padding: 3px 4px !important;
      border: 1.2px solid #1e293b !important;
      text-align: left;
      font-size: 7pt !important;
      word-break: break-word !important;
    }
    .mindmap-node table th {
      background-color: #f1f5f9 !important;
      color: #1e293b !important;
    }
    .mindmap-node table tr:nth-child(even) {
      background-color: #f8fafc;
    }
    .mindmap-node pre {
      background: #f8fafc;
      border: 1.2px solid #1e293b;
      border-radius: 4px;
      padding: 6px;
      margin: 6px 0;
      overflow-x: auto;
    }
    .mindmap-node pre code {
      font-size: 7.5pt !important;
      white-space: pre-wrap !important;
      word-break: break-all !important;
      color: #1e293b;
    }
    .mindmap-node code {
      font-family: Consolas, monospace;
      background-color: #f1f5f9;
      color: #c41d7f;
      padding: 1px 3px;
      border-radius: 3px;
      font-size: 7.5pt;
      border: 1px solid #cbd5e1;
    }
    .mindmap-node .info, .mindmap-node .what, .mindmap-node .warn, .mindmap-node .crit {
      padding: 6px 8px;
      margin: 6px 0;
      border-radius: 6px;
      border: 1.2px solid #1e293b !important;
      font-size: 7.5pt;
      line-height: 1.3;
    }
    .mindmap-node .info { border-left: 4px solid #3b82f6 !important; background-color: #f0f4f8; }
    .mindmap-node .what { border-left: 4px solid #2e7d32 !important; background-color: #edf7ed; }
    .mindmap-node .warn { border-left: 4px solid #f57f17 !important; background-color: #fffde7; }
    .mindmap-node .crit { border-left: 4px solid #c62828 !important; background-color: #ffebee; }
    .mindmap-node .tag {
      padding: 1px 3px;
      font-size: 6pt;
      margin-right: 4px;
    }
    
    .mindmap-node::after {
      content: '';
      position: absolute;
      top: 50%;
      width: 40px;
      height: 2px;
      background-color: #1e293b;
      z-index: 1;
    }
    .column-left .mindmap-node::after {
      right: -42px;
    }
    .column-right .mindmap-node::after {
      left: -42px;
    }
    .pagebreak { page-break-before: always; clear: both; }`
  }
};

const FORMAT_THEMES = {
  pdf: [
    { value: 'classic', label: 'Clássico' },
    { value: 'minimalist', label: 'Minimalista' },
    { value: 'executive', label: 'Executivo' },
    { value: 'notebook', label: 'Caderno' },
    { value: 'timeline', label: 'Linha do Tempo' }
  ],
  mindmap: [
    { value: 'mindmap', label: 'Neo-Brutalista' }
  ]
};

function changeDocumentFormat(format, autoLoadTheme = true) {
  localStorage.setItem('documentFormat', format);

  const themeSelect = document.getElementById('themeSelect');
  if (!themeSelect) return;

  themeSelect.innerHTML = '';
  const themes = FORMAT_THEMES[format] || FORMAT_THEMES.pdf;
  themes.forEach(theme => {
    const opt = document.createElement('option');
    opt.value = theme.value;
    opt.textContent = theme.label;
    themeSelect.appendChild(opt);
  });

  if (autoLoadTheme) {
    const defaultTheme = format === 'mindmap' ? 'mindmap' : 'classic';
    themeSelect.value = defaultTheme;
    changePDFTheme(defaultTheme, true);
  }
}

function changePDFTheme(themeId, updateSelect = false) {
  const config = THEME_CONFIGS[themeId] || THEME_CONFIGS.classic;

  // Salva no localStorage para persistência
  localStorage.setItem('pdfTheme', themeId);

  // Atualiza a tag de estilo de template
  const templateStyleTag = document.getElementById('templateStyles');
  if (templateStyleTag) {
    templateStyleTag.innerText = config.css;
  }

  // Atualiza o textarea no modal de instruções
  const promptTextarea = document.getElementById('promptTextarea');
  if (promptTextarea) {
    promptTextarea.value = config.prompt;
  }

  // Atualiza o select do design se solicitado
  if (updateSelect) {
    const select = document.getElementById('themeSelect');
    if (select) select.value = themeId;
  }

  // Atualiza a visualização ao vivo
  updatePreview();
}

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

  // Inicializa o formato do documento (salvo ou pdf por padrão)
  const savedFormat = localStorage.getItem('documentFormat') || 'pdf';
  const formatSelect = document.getElementById('formatSelect');
  if (formatSelect) {
    formatSelect.value = savedFormat;
  }
  changeDocumentFormat(savedFormat, false);

  // Inicializa o tema do PDF (salvo ou clássico por padrão)
  const savedTheme = localStorage.getItem('pdfTheme') || 'classic';
  const formatThemes = FORMAT_THEMES[savedFormat] || FORMAT_THEMES.pdf;
  const themeExists = formatThemes.some(t => t.value === savedTheme);
  const finalTheme = themeExists ? savedTheme : (savedFormat === 'mindmap' ? 'mindmap' : 'classic');
  changePDFTheme(finalTheme, true);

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
function formatMindMapHTML(htmlContent) {
  if (!htmlContent || htmlContent.trim() === '') return htmlContent;
  if (htmlContent.includes('mindmap-container')) {
    return htmlContent;
  }

  // Remove tags de estilo para evitar conflitos na extração
  const cleanHTML = htmlContent.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, '');

  const parser = new DOMParser();
  const doc = parser.parseFromString(cleanHTML, 'text/html');

  const h1 = doc.querySelector('h1');
  let h1Text = h1 ? h1.innerHTML : '';
  let skipFirstH2 = false;

  if (!h1Text) {
    const firstH2 = doc.querySelector('h2');
    if (firstH2) {
      h1Text = firstH2.innerHTML;
      skipFirstH2 = true;
    } else {
      h1Text = 'TÓPICO CENTRAL';
    }
  }

  const branches = [];
  let currentBranch = null;

  const elements = Array.from(doc.body ? doc.body.children : doc.children);

  elements.forEach(node => {
    if (node.tagName === 'H1') {
      return;
    }

    if (node.tagName === 'H2') {
      if (skipFirstH2) {
        skipFirstH2 = false;
        return;
      }
      if (currentBranch) {
        branches.push(currentBranch);
      }
      currentBranch = {
        title: node.innerHTML,
        content: []
      };
    } else {
      if (currentBranch) {
        currentBranch.content.push(node.outerHTML);
      }
    }
  });

  if (currentBranch) {
    branches.push(currentBranch);
  }

  if (branches.length === 0 && !h1) {
    return htmlContent;
  }

  // Limita a 4 ramos por página para caber perfeitamente no A4 paisagem
  const maxBranchesPerPage = 4;
  const pagesHTML = [];
  const colors = ['node-pink', 'node-green', 'node-purple', 'node-orange', 'node-blue', 'node-yellow'];

  for (let i = 0; i < branches.length; i += maxBranchesPerPage) {
    const pageBranches = branches.slice(i, i + maxBranchesPerPage);

    // Distribui os ramos da página (metade esquerda, metade direita)
    const half = Math.ceil(pageBranches.length / 2);
    const leftBranches = pageBranches.slice(0, half);
    const rightBranches = pageBranches.slice(half);

    const renderBranch = (branch, index) => {
      const colorClass = colors[(i + index) % colors.length];
      return `
        <div class="mindmap-node ${colorClass}">
          <h2>${branch.title}</h2>
          ${branch.content.join('\n')}
        </div>
      `;
    };

    const leftHTML = leftBranches.map((b, idx) => renderBranch(b, idx)).join('\n');
    const rightHTML = rightBranches.map((b, idx) => renderBranch(b, idx + half)).join('\n');

    const pageHTML = `
      <div class="mindmap-container">
        <div class="mindmap-column column-left">
          ${leftHTML}
        </div>
        <div class="mindmap-center">
          <div class="center-icon">💡</div>
          <h1>${h1Text}</h1>
        </div>
        <div class="mindmap-column column-right">
          ${rightHTML}
        </div>
      </div>
    `;
    pagesHTML.push(pageHTML);
  }

  // Une as páginas com uma quebra de página A4
  return pagesHTML.join('\n<div class="pagebreak"></div>\n');
}

function getFinalHTML() {
  let inputCode = document.getElementById('htmlInput').value;
  const themeSelect = document.getElementById('themeSelect');
  const selectedTheme = themeSelect ? themeSelect.value : 'classic';

  if (selectedTheme === 'mindmap' && !inputCode.includes('mindmap-container')) {
    inputCode = formatMindMapHTML(inputCode);
  }

  const cssStyles = document.getElementById('templateStyles').innerText;

  // Substitui qualquer tag <style> existente no código pelo CSS do tema selecionado
  if (/<style[^>]*>([\s\S]*?)<\/style>/gi.test(inputCode)) {
    inputCode = inputCode.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, `<style>${cssStyles}</style>`);
  }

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

  // Habilita edição direta no iframe
  if (iframeDoc.body) {
    iframeDoc.body.setAttribute("contenteditable", "true");
    // Adiciona um CSS simples para melhorar a UX ao editar (remove o outline padrão)
    const style = iframeDoc.createElement('style');
    style.innerHTML = `body[contenteditable="true"] { outline: 2px dashed rgba(99, 102, 241, 0.3) !important; outline-offset: -4px; transition: outline 0.3s; } body[contenteditable="true"]:focus { outline: 2px dashed rgba(99, 102, 241, 0.8) !important; }`;
    iframeDoc.head.appendChild(style);

    iframeDoc.body.addEventListener('input', function() {
      // Pega o conteúdo modificado do iframe
      let editedHTML = iframeDoc.body.innerHTML;
      
      // Sincroniza com o textarea
      const htmlInput = document.getElementById('htmlInput');
      if (htmlInput) {
        // Se o usuário digitou HTML completo antes, tentamos manter
        if (htmlInput.value.includes('<body')) {
           // Substitui apenas o conteúdo do body na string original
           const bodyRegex = /<body[^>]*>([\s\S]*?)<\/body>/i;
           htmlInput.value = htmlInput.value.replace(bodyRegex, `<body>${editedHTML}</body>`);
        } else {
           htmlInput.value = editedHTML;
        }
        
        // Sincroniza com o Monaco Editor no React
        if (typeof window.syncMonaco === 'function') {
           window.syncMonaco(htmlInput.value);
        }
        
        // Aciona o salvamento automático (autosave) sem recarregar o iframe
        if (typeof window.triggerAutosave === 'function') {
          window.triggerAutosave();
        }
      }
    });
  }
}

function loadSampleToEditor() {
  state.activePdfId = null;
  const themeSelect = document.getElementById('themeSelect');
  const selectedTheme = themeSelect ? themeSelect.value : 'classic';

  let sample = '';
  if (selectedTheme === 'mindmap') {
    sample = `<div class="mindmap-container">
  <!-- Coluna da Esquerda (Ramos 1 e 2) -->
  <div class="mindmap-column column-left">
    <div class="mindmap-node node-pink">
      <h2>🧠 Introdução</h2>
      <p>O objetivo do mapa mental é organizar informações complexas de forma visual.</p>
    </div>
    <div class="mindmap-node node-green">
      <h2>⚡ Benefícios</h2>
      <p>Melhora a memorização, facilita revisões e estimula o pensamento criativo.</p>
    </div>
  </div>

  <!-- Centro (Nó Central) -->
  <div class="mindmap-center">
    <div class="center-icon">💡</div>
    <h1>MAPA MENTAL</h1>
  </div>

  <!-- Coluna da Direita (Ramos 3 e 4) -->
  <div class="mindmap-column column-right">
    <div class="mindmap-node node-orange">
      <h2>🛠️ Como Fazer</h2>
      <p>Comece com um nó central, puxe ramificações e use cores e palavras-chave.</p>
    </div>
    <div class="mindmap-node node-blue">
      <h2>🚀 Aplicações</h2>
      <p>Excelente para fichas de estudo, planejamento de projetos e brainstormings.</p>
    </div>
  </div>
</div>`;
  } else {
    sample = `<h1>Minhas Fichas de Estudo Dinâmicas</h1>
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
  }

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

  const themeSelect = document.getElementById('themeSelect');
  const selectedTheme = themeSelect ? themeSelect.value : 'classic';
  const orientation = selectedTheme === 'mindmap' ? 'landscape' : 'portrait';

  const opt = {
    margin:       selectedTheme === 'mindmap' ? [10, 10, 10, 10] : [15, 15, 15, 15],
    filename:     'ficha_de_estudos.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true, logging: false },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: orientation },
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
    const themeSelect = document.getElementById('themeSelect');
    const formatSelect = document.getElementById('formatSelect');
    const theme = themeSelect ? themeSelect.value : 'classic';
    const format = formatSelect ? formatSelect.value : 'A4';
    
    let response;
    if (state.activePdfId) {
      response = await fetch(`/pdfs/${state.activePdfId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${state.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, htmlContent: rawHTML, theme, format })
      });
    } else {
      response = await fetch('/pdfs', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${state.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, htmlContent: rawHTML, theme, format })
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
    
    if (pdf.theme) {
      const themeSelect = document.getElementById('themeSelect');
      if (themeSelect) themeSelect.value = pdf.theme;
    }
    
    if (pdf.format) {
      const formatSelect = document.getElementById('formatSelect');
      if (formatSelect) formatSelect.value = pdf.format;
    }
    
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
