export interface ThemeConfig {
  prompt: string;
  css: string;
}

export const THEME_CONFIGS: Record<string, ThemeConfig> = {
  classic: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para visualização e impressão em PDF.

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
- Deixe a paginação fluir naturalmente. NUNCA insira quebras de página artificiais forçadas como <div class="pagebreak"></div> entre seções. Organize o conteúdo exclusivamente com títulos estruturados (<h2>, <h3>) e parágrafos, permitindo que a paginação seja fluida e automática sem gerar páginas vazias.

3. CAIXAS DE DESTAQUE:
- Caixa Geral/Card: <div class="card">Seu conteúdo ou síntese</div>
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

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.`,
    css: `body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.5;
      color: #1a202c;
      margin: 0;
      padding: 24px;
      background-color: #faf9f6;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 850px;
        margin: 20px auto;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
        border-radius: 8px;
        background-color: #faf9f6;
      }
      html { background-color: #e2e8f0; }
    }
    @media print {
      body {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background-color: #ffffff !important;
        box-shadow: none !important;
        border: none !important;
        border-radius: 0 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .card, .info, .what, .warn, .crit {
        box-shadow: none !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      table.lines {
        box-shadow: none !important;
        border: 1px solid #cbd5e1 !important;
      }
      table.lines th, table.lines td {
        padding: 5px 8px !important;
      }
    }
    h1 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 21pt;
      color: #0f172a;
      border-bottom: 3px solid #d4af37;
      padding-bottom: 8px;
      margin-top: 0;
      margin-bottom: 14pt;
      text-align: center;
      text-transform: uppercase;
      letter-spacing: 1.5px;
    }
    h2 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 14pt;
      color: #1e293b;
      margin-top: 16pt;
      margin-bottom: 8pt;
      padding-left: 10px;
      border-left: 4px solid #d4af37;
      page-break-after: avoid;
      break-after: avoid;
    }
    h3 {
      font-size: 11.5pt;
      color: #334155;
      margin-top: 12pt;
      margin-bottom: 6pt;
      font-weight: 600;
      page-break-after: avoid;
      break-after: avoid;
    }
    p { margin-top: 0; margin-bottom: 8pt; text-align: justify; }
    strong { color: #0f172a; font-weight: 700; }
    a { color: #2563eb; text-decoration: none; border-bottom: 1px dotted #2563eb; }
    code {
      font-family: 'Fira Code', Consolas, monospace;
      background-color: #f1f5f9;
      padding: 1.5px 5px;
      border-radius: 3px;
      font-size: 8.5pt;
      color: #0f172a;
    }
    .codewrap {
      background-color: #0f172a;
      color: #f8fafc;
      padding: 10px 12px;
      border-radius: 6px;
      overflow-x: auto;
      font-family: 'Fira Code', Consolas, monospace;
      font-size: 8.5pt;
      margin-bottom: 10pt;
      box-shadow: inset 0 2px 4px rgba(0,0,0,0.3);
    }
    .codewrap .k { color: #c678dd; font-weight: bold; }
    .codewrap .s { color: #98c379; }
    .codewrap .c { color: #5c6370; font-style: italic; }
    .codewrap .f { color: #61afef; }
    .codewrap .n { color: #d19a66; }
    .card {
      padding: 8px 12px;
      margin-bottom: 8pt;
      border-radius: 6px;
      background-color: #ffffff;
      border: 1px solid #e2e8f0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.02);
      break-inside: avoid;
      page-break-inside: avoid;
      font-size: 9.5pt;
      line-height: 1.45;
    }
    .info, .what, .warn, .crit {
      padding: 8px 12px;
      margin-bottom: 8pt;
      border-radius: 6px;
      break-inside: avoid;
      page-break-inside: avoid;
      box-shadow: 0 2px 4px rgba(0,0,0,0.02);
      border-left: 4px solid;
      font-size: 9.5pt;
      line-height: 1.45;
    }
    .info { background-color: #eff6ff; border-left-color: #3b82f6; color: #1e3a8a; }
    .what { background-color: #f0fdf4; border-left-color: #22c55e; color: #14532d; }
    .warn { background-color: #fefce8; border-left-color: #eab308; color: #713f12; }
    .crit { background-color: #fef2f2; border-left-color: #ef4444; color: #7f1d1d; }
    .tag {
      display: inline-block;
      padding: 1.5px 6px;
      border-radius: 3px;
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      margin-right: 8px;
      color: white;
      letter-spacing: 0.3px;
    }
    .info .tag { background-color: #2563eb; background: linear-gradient(135deg, #3b82f6, #2563eb); }
    .what .tag { background-color: #16a34a; background: linear-gradient(135deg, #22c55e, #16a34a); }
    .warn .tag { background-color: #ca8a04; background: linear-gradient(135deg, #eab308, #ca8a04); }
    .crit .tag { background-color: #dc2626; background: linear-gradient(135deg, #ef4444, #dc2626); }
    table.lines {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10pt;
      background-color: white;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: 0 0 0 1px #e2e8f0;
      font-size: 8.5pt;
      line-height: 1.4;
    }
    table.lines th {
      background-color: #0f172a;
      color: white;
      padding: 6px 8px;
      text-align: left;
      font-weight: 600;
    }
    table.lines td {
      padding: 5px 8px;
      border-bottom: 1px solid #e2e8f0;
    }
    table.lines tr:last-child td { border-bottom: none; }
    table.lines tr:nth-child(even) { background-color: #f8fafc; }
    .pagebreak { page-break-before: always; break-before: page; clear: both; }`
  },
  minimalist: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para visualização e impressão em PDF.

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
- Deixe a paginação fluir naturalmente. NUNCA insira quebras de página artificiais forçadas como <div class="pagebreak"></div> entre seções. Organize o conteúdo exclusivamente com títulos estruturados (<h2>, <h3>) e parágrafos, permitindo que a paginação seja fluida e automática sem gerar páginas vazias.

3. CAIXAS DE DESTAQUE (Formatadas com bordas finas e fundos suaves):
- Caixa Geral/Card: <div class="card">Seu conteúdo ou síntese</div>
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

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.`,
    css: `body {
      font-family: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 10.5pt;
      line-height: 1.8;
      color: #000000;
      margin: 0;
      padding: 50px;
      background-color: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 800px;
        margin: 40px auto;
        box-shadow: 0 20px 40px rgba(0,0,0,0.08);
        border-radius: 0px;
        border: 1px solid #f0f0f0;
      }
      html { background-color: #f5f5f5; }
    }
    @media print {
      body {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background-color: #ffffff !important;
        box-shadow: none !important;
        border: none !important;
      }
      h2 {
        background-color: #f0fdfa !important;
        border: 1px solid #ccfbf1 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .card, .info, .what, .warn, .crit {
        box-shadow: none !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      table.lines {
        border: 1px solid #000000 !important;
      }
      table.lines th, table.lines td {
        padding: 8px 10px !important;
      }
    }
    h1 {
      font-size: 22pt;
      color: #000000;
      border-bottom: 2px solid #000000;
      padding-bottom: 8px;
      margin-top: 0;
      margin-bottom: 16pt;
      font-weight: 800;
      letter-spacing: -0.5px;
    }
    h2 {
      font-size: 16pt;
      color: #000000;
      margin-top: 30pt;
      margin-bottom: 15pt;
      font-weight: 700;
      display: inline-block;
      background-color: #e0f2f1;
      padding: 5px 15px;
      border-radius: 20px;
      page-break-after: avoid;
      break-after: avoid;
    }
    h3 {
      font-size: 13pt;
      color: #333333;
      margin-top: 20pt;
      margin-bottom: 10pt;
      font-weight: 600;
      page-break-after: avoid;
      break-after: avoid;
    }
    p { margin-top: 0; margin-bottom: 15pt; text-align: left; }
    strong { font-weight: 700; color: #000000; }
    a { color: #00897b; text-decoration: none; border-bottom: 2px solid #00897b; }
    code {
      font-family: monospace;
      background-color: #000000;
      color: #ffffff;
      padding: 2px 8px;
      border-radius: 0px;
      font-size: 0.9em;
    }
    .codewrap {
      background-color: #fafafa;
      color: #333;
      padding: 20px;
      border: 1px solid #eaeaea;
      border-left: 4px solid #000000;
      overflow-x: auto;
      font-family: monospace;
      font-size: 9.5pt;
      margin-bottom: 20pt;
    }
    .codewrap .k { color: #000000; font-weight: bold; }
    .codewrap .s { color: #555555; }
    .codewrap .c { color: #999999; font-style: italic; }
    .codewrap .f { color: #00897b; }
    .codewrap .n { color: #000000; }
    .card {
      padding: 20px;
      margin-bottom: 20pt;
      border: 1px solid #1e293b;
      background-color: #ffffff;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info, .what, .warn, .crit {
      padding: 20px;
      margin-bottom: 20pt;
      border: 1px solid #eaeaea;
      border-radius: 0px;
      background-color: #ffffff;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info { border-left: 4px solid #0d9488; }
    .what { border-left: 4px solid #43a047; }
    .warn { border-left: 4px solid #fb8c00; }
    .crit { border-left: 4px solid #e53935; }
    .tag {
      display: block;
      font-size: 8pt;
      font-weight: 800;
      text-transform: uppercase;
      margin-bottom: 8px;
      letter-spacing: 2px;
    }
    .info .tag { color: #0d9488; }
    .what .tag { color: #43a047; }
    .warn .tag { color: #fb8c00; }
    .crit .tag { color: #e53935; }
    table.lines {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20pt;
      border: 1px solid #000000;
    }
    table.lines th {
      background-color: #000000;
      color: #ffffff;
      padding: 15px;
      text-align: left;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 9pt;
    }
    table.lines td {
      padding: 15px;
      border-bottom: 1px solid #eaeaea;
    }
    .pagebreak { page-break-before: always; break-before: page; clear: both; }`
  },
  executive: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para visualização e impressão em PDF.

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
- Deixe a paginação fluir naturalmente. NUNCA insira quebras de página artificiais forçadas como <div class="pagebreak"></div> entre seções. Organize o conteúdo exclusivamente com títulos estruturados (<h2>, <h3>) e parágrafos, permitindo que a paginação seja fluida e automática sem gerar páginas vazias.

3. CAIXAS DE DESTAQUE:
- Caixa Geral/Card: <div class="card">Seu conteúdo ou síntese</div>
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

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.`,
    css: `body {
      font-family: 'Georgia', serif;
      font-size: 11pt;
      line-height: 1.6;
      color: #2c3e50;
      margin: 0;
      padding: 40px;
      background-color: #fcfcfc;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 820px;
        margin: 30px auto;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        border: 1px solid #cbd5e1;
      }
      html { background-color: #94a3b8; }
    }
    @media print {
      body {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background-color: #ffffff !important;
        box-shadow: none !important;
        border: none !important;
      }
      .card, .info, .what, .warn, .crit {
        box-shadow: none !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      table.lines {
        border: 1px solid #8b1c31 !important;
      }
      table.lines th, table.lines td {
        padding: 6px 8px !important;
      }
    }
    h1 {
      font-family: 'Arial', sans-serif;
      font-size: 24pt;
      color: #8b1c31;
      border-bottom: 2px solid #8b1c31;
      padding-bottom: 5px;
      margin-top: 0;
      margin-bottom: 20pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    h2 {
      font-family: 'Arial', sans-serif;
      font-size: 14pt;
      color: #ffffff;
      background-color: #8b1c31;
      padding: 8px 15px;
      margin-top: 25pt;
      margin-bottom: 15pt;
      text-transform: uppercase;
      letter-spacing: 1px;
      page-break-after: avoid;
      break-after: avoid;
    }
    h3 {
      font-family: 'Arial', sans-serif;
      font-size: 12pt;
      color: #334155;
      margin-top: 15pt;
      margin-bottom: 10pt;
      font-weight: 700;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 3px;
      page-break-after: avoid;
      break-after: avoid;
    }
    p { margin-top: 0; margin-bottom: 12pt; text-align: justify; }
    strong { color: #000000; }
    a { color: #8b1c31; text-decoration: underline; }
    code { font-family: 'Courier New', Courier, monospace; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 1px 4px; }
    .codewrap {
      background-color: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 5px solid #8b1c31;
      padding: 15px;
      font-family: 'Courier New', Courier, monospace;
      font-size: 9.5pt;
      margin-bottom: 15pt;
    }
    .codewrap .k { color: #0000ff; font-weight: bold; }
    .codewrap .s { color: #a31515; }
    .codewrap .c { color: #008000; }
    .codewrap .f { color: #795e26; }
    .codewrap .n { color: #098658; }
    .card {
      padding: 15px;
      margin-bottom: 15pt;
      border: 1px solid #cbd5e1;
      border-left: 6px solid #8b1c31;
      background-color: #ffffff;
      box-shadow: 2px 2px 0px rgba(0,0,0,0.06);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info, .what, .warn, .crit {
      padding: 15px;
      margin-bottom: 15pt;
      border: 1px solid;
      background-color: #ffffff;
      box-shadow: 2px 2px 0px rgba(0,0,0,0.1);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info { border-color: #3b82f6; border-left: 8px solid #3b82f6; }
    .what { border-color: #10b981; border-left: 8px solid #10b981; }
    .warn { border-color: #f59e0b; border-left: 8px solid #f59e0b; }
    .crit { border-color: #ef4444; border-left: 8px solid #ef4444; }
    .tag { display: block; font-family: 'Arial', sans-serif; font-weight: bold; font-size: 9pt; margin-bottom: 5px; text-transform: uppercase; }
    .info .tag { color: #3b82f6; }
    .what .tag { color: #10b981; }
    .warn .tag { color: #f59e0b; }
    .crit .tag { color: #ef4444; }
    table.lines { width: 100%; border-collapse: collapse; margin-bottom: 15pt; border: 2px solid #8b1c31; }
    table.lines th { background-color: #8b1c31; color: white; padding: 10px; text-align: left; font-family: 'Arial', sans-serif; }
    table.lines td { padding: 10px; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #cbd5e1; }
    .pagebreak { page-break-before: always; break-before: page; clear: both; }`
  },
  notebook: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para visualização e impressão em PDF.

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
- Deixe a paginação fluir naturalmente. NUNCA insira quebras de página artificiais forçadas como <div class="pagebreak"></div> entre seções. Organize o conteúdo exclusivamente com títulos estruturados (<h2>, <h3>) e parágrafos, permitindo que a paginação seja fluida e automática sem gerar páginas vazias.

3. CAIXAS DE DESTAQUE (Post-it / Sticky Notes):
Estilizadas como post-its de anotação colados sobre a folha, levemente inclinados e com sombras suaves.
- Caixa Geral/Card: <div class="card">Seu texto ou anotação</div>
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

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.`,
    css: `body {
      font-family: 'Comic Sans MS', 'Caveat', cursive, sans-serif;
      font-size: 12pt;
      line-height: 28px;
      color: #1e3a8a;
      margin: 0;
      padding: 40px 40px 40px 100px;
      background-color: #fefffa;
      background-image: repeating-linear-gradient(transparent, transparent 27px, #93c5fd 27px, #93c5fd 28px);
      position: relative;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body::before {
      content: '';
      position: absolute;
      top: 0;
      left: 70px;
      width: 2px;
      height: 100%;
      background-color: #ef4444;
      z-index: 10;
    }
    body::after {
      content: '';
      position: absolute;
      top: 0;
      left: 76px;
      width: 1px;
      height: 100%;
      background-color: #fca5a5;
      z-index: 10;
    }
    @media screen {
      body {
        max-width: 800px;
        margin: 30px auto;
        box-shadow: -10px 10px 20px rgba(0,0,0,0.15);
        border-radius: 0 15px 15px 0;
      }
      html { background-color: #475569; }
    }
    @media print {
      body {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background-color: #ffffff !important;
        background-image: none !important;
        box-shadow: none !important;
        border: none !important;
      }
      body::before, body::after {
        display: none !important;
      }
      h2 {
        transform: none !important;
        box-shadow: none !important;
        display: inline-block !important;
      }
      .card, .info, .what, .warn, .crit {
        transform: none !important;
        box-shadow: none !important;
        border: 1px solid #cbd5e1 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      .info::before, .what::before, .warn::before, .crit::before {
        display: none !important;
      }
      table.lines {
        margin-top: 14pt !important;
        border: 1px solid #94a3b8 !important;
        box-shadow: none !important;
      }
      table.lines th, table.lines td {
        padding: 6px 8px !important;
      }
    }
    h1 {
      font-size: 22pt;
      color: #b91c1c;
      margin-top: 0;
      margin-bottom: 14px;
      text-align: center;
      text-decoration: underline;
      text-decoration-style: wavy;
      text-decoration-color: #b91c1c;
      line-height: 1.2;
    }
    h2 {
      font-size: 15pt;
      color: #1d4ed8;
      margin-top: 18px;
      margin-bottom: 0px;
      background-color: #fef08a;
      display: inline-block;
      padding: 0 10px;
      transform: rotate(-1deg);
      box-shadow: 2px 2px 5px rgba(0,0,0,0.1);
      page-break-after: avoid;
      break-after: avoid;
    }
    h3 {
      font-size: 16pt;
      color: #0369a1;
      margin-top: 28px;
      margin-bottom: 0px;
      text-decoration: underline;
      page-break-after: avoid;
      break-after: avoid;
    }
    p { margin-top: 28px; margin-bottom: 0; }
    strong { color: #000; }
    a { color: #2563eb; text-decoration: underline; }
    code { font-family: monospace; background-color: rgba(0,0,0,0.05); padding: 0 4px; }
    .codewrap {
      background-color: #1e293b;
      color: #f8fafc;
      padding: 15px;
      border-radius: 8px;
      font-family: monospace;
      font-size: 10pt;
      margin-top: 28px;
      line-height: 1.5;
      box-shadow: 4px 4px 0 #94a3b8;
    }
    .card {
      padding: 15px 20px;
      margin-top: 28px;
      background-color: #ffffff;
      border: 1px solid #94a3b8;
      border-radius: 8px;
      box-shadow: 3px 3px 6px rgba(0,0,0,0.06);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info, .what, .warn, .crit {
      padding: 15px 20px;
      margin-top: 28px;
      background-color: #fef9c3;
      box-shadow: 3px 3px 10px rgba(0,0,0,0.1);
      border-top-left-radius: 20px 50px;
      border-bottom-right-radius: 50px 20px;
      transform: rotate(0.5deg);
      position: relative;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info::before, .what::before, .warn::before, .crit::before {
      content: '📌';
      position: absolute;
      top: -10px;
      left: 50%;
      font-size: 24px;
    }
    .info { background-color: #e0f2fe; }
    .what { background-color: #dcfce7; }
    .warn { background-color: #fef3c7; }
    .crit { background-color: #fee2e2; }
    .tag { display: block; font-weight: bold; margin-bottom: 10px; font-size: 14pt; }
    table.lines { width: 100%; margin-top: 28px; border: 2px solid #94a3b8; background-color: white; }
    table.lines th { background-color: #94a3b8; color: white; padding: 10px; }
    table.lines td { padding: 10px; border: 1px solid #cbd5e1; }
    .pagebreak { page-break-before: always; break-before: page; clear: both; }`
  },
  timeline: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para visualização e impressão em PDF.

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
- Deixe a paginação fluir naturalmente. NUNCA insira quebras de página artificiais forçadas como <div class="pagebreak"></div> entre seções. Organize o conteúdo exclusivamente com títulos estruturados (<h2>, <h3>) e parágrafos, permitindo que a paginação seja fluida e automática sem gerar páginas vazias.

3. CAIXAS DE DESTAQUE:
Estilizadas com bordas esquerdas coloridas e fundos translúcidos muito limpos.
- Caixa Geral/Card: <div class="card">Seu marco ou síntese</div>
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

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.`,
    css: `body {
      font-family: 'Inter', sans-serif;
      font-size: 10.5pt;
      line-height: 1.7;
      color: #334155;
      margin: 0;
      padding: 40px 40px 40px 80px;
      background-color: #f8fafc;
      position: relative;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body::before {
      content: '';
      position: absolute;
      top: 40px;
      bottom: 40px;
      left: 40px;
      width: 4px;
      background: linear-gradient(to bottom, #3b82f6, #8b5cf6, #ec4899);
      border-radius: 4px;
      z-index: 1;
    }
    @media screen {
      body {
        max-width: 800px;
        margin: 30px auto;
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        border-radius: 12px;
      }
      html { background-color: #e2e8f0; }
    }
    @media print {
      body {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background-color: #ffffff !important;
        box-shadow: none !important;
        border: none !important;
      }
      body::before {
        display: none !important;
      }
      h1 {
        background: none !important;
        -webkit-text-fill-color: #0f172a !important;
        color: #0f172a !important;
      }
      h2 {
        border-left: 4px solid #4f46e5 !important;
        padding-left: 12px !important;
        margin-top: 24pt !important;
        margin-bottom: 12pt !important;
      }
      h2::before {
        display: none !important;
      }
      .card, .info, .what, .warn, .crit {
        box-shadow: none !important;
        border: 1px solid #e2e8f0 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      table.lines {
        box-shadow: none !important;
        border: 1px solid #e2e8f0 !important;
      }
      table.lines th, table.lines td {
        padding: 8px 12px !important;
      }
    }
    h1 {
      font-size: 21pt;
      color: #0f172a;
      margin-top: 0;
      margin-bottom: 16pt;
      font-weight: 800;
      background: -webkit-linear-gradient(45deg, #3b82f6, #ec4899);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    h2 {
      font-size: 16pt;
      color: #1e293b;
      margin-top: 40pt;
      margin-bottom: 15pt;
      position: relative;
      page-break-after: avoid;
      break-after: avoid;
    }
    h2::before {
      content: '';
      position: absolute;
      left: -48.5px;
      top: 50%;
      transform: translateY(-50%);
      width: 16px;
      height: 16px;
      background-color: #f8fafc;
      border: 4px solid #8b5cf6;
      border-radius: 50%;
      z-index: 2;
    }
    h3 {
      font-size: 13pt;
      color: #475569;
      margin-top: 20pt;
      page-break-after: avoid;
      break-after: avoid;
    }
    p { margin-top: 0; margin-bottom: 15pt; }
    .codewrap {
      background-color: #0f172a; color: #e2e8f0;
      padding: 20px; border-radius: 12px;
      font-family: monospace; font-size: 9.5pt;
      margin-bottom: 20pt;
      box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
    }
    .card {
      padding: 20px;
      margin-bottom: 20pt;
      border-radius: 12px;
      background-color: #ffffff;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info, .what, .warn, .crit {
      padding: 20px;
      margin-bottom: 20pt;
      border-radius: 12px;
      background-color: #ffffff;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
      position: relative;
      overflow: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .info::before, .what::before, .warn::before, .crit::before {
      content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 6px;
    }
    .info::before { background-color: #3b82f6; }
    .what::before { background-color: #10b981; }
    .warn::before { background-color: #f59e0b; }
    .crit::before { background-color: #ef4444; }
    .tag { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 8pt; font-weight: bold; text-transform: uppercase; margin-bottom: 10px; color: white; }
    .info .tag { background-color: #3b82f6; }
    .what .tag { background-color: #10b981; }
    .warn .tag { background-color: #f59e0b; }
    .crit .tag { background-color: #ef4444; }
    table.lines { width: 100%; border-collapse: separate; border-spacing: 0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); margin-bottom: 20pt; }
    table.lines th { background-color: #f1f5f9; padding: 15px; text-align: left; color: #475569; }
    table.lines td { padding: 15px; background-color: white; border-top: 1px solid #f1f5f9; }
    .pagebreak { page-break-before: always; break-before: page; clear: both; }`
  },
  mindmap: {
    prompt: `Você é um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo estruturado em forma de Mapa Mental, pronto para visualização e conversão em PDF no navegador.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA MAPA MENTAL):
Use exatamente a estrutura HTML em colunas para simular um mapa mental físico.
- Um contêiner geral: <div class="mindmap-container">
- Coluna da esquerda: <div class="mindmap-column column-left"> contendo de 2 a 3 nós (<div class="mindmap-node node-pink">, <div class="mindmap-node node-green"> ou <div class="mindmap-node node-purple">).
- Nó central: <div class="mindmap-center"><div class="center-icon">💡</div><h1>TÍTULO CENTRAL</h1></div>
- Coluna da direita: <div class="mindmap-column column-right"> contendo de 2 a 3 nós (<div class="mindmap-node node-orange">, <div class="mindmap-node node-blue"> ou <div class="mindmap-node node-yellow">).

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
- Deixe o layout distribuir o conteúdo de forma compacta e fluida. NUNCA insira quebras de página artificiais forçadas como <div class="pagebreak"></div> entre seções ou nós; mantenha os ramos agrupados harmonicamente sem criar páginas vazias.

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

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.`,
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
    @media print {
      body {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background-color: #ffffff !important;
        box-shadow: none !important;
        border: none !important;
      }
      .mindmap-container {
        height: auto !important;
        min-height: 600px !important;
        padding: 10px 0 !important;
      }
      .mindmap-node, .mindmap-center {
        box-shadow: 2px 2px 0px #1e293b !important;
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }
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
      min-width: 150px;
      min-height: 100px;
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
      resize: both;
      overflow: auto;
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
      min-width: 150px;
      min-height: 80px;
      overflow: auto;
      resize: both;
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
    .mindmap-node .card {
      padding: 6px 8px;
      margin: 6px 0;
      border-radius: 6px;
      border: 1.2px solid #1e293b;
      background-color: #ffffff;
      font-size: 7.5pt;
      line-height: 1.3;
      break-inside: avoid;
      page-break-inside: avoid;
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
      width: 140px;
      height: 2px;
      background-color: #1e293b;
      z-index: 1;
    }
    .column-left .mindmap-node::after {
      right: -142px;
    }
    .column-right .mindmap-node::after {
      left: -142px;
    }
    .pagebreak { page-break-before: always; break-before: page; clear: both; }`
  },
  'editorial-warm': {
    prompt: `Você é um especialista em desenvolvimento web e design editorial de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo, pronto para visualização e impressão em PDF.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (EDITORIAL QUENTE):
Use exatamente a estrutura HTML e CSS do tema Editorial Quente (Papel & Tinta).
- Tinta Principal (Carvão): #1C1917 (use para h1, h2, h3 e texto principal).
- Cor de Destaque (Terracota): #C2592B (use para categoria superior, bordas de caixas de destaque e detalhes sutis).
- Papel Quente: #FFFDF9 e fundo suave #FAF6F0 para cabeçalhos de tabela e blocos.
- Tamanho da fonte do body: 10pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>Título do Documento</h1> (Apenas um por documento).
- <h2>1. Título da Seção</h2> (Sempre numerado e limpo).
- <h3>Subtítulo</h3>.
- <p>Parágrafos claros, bem espaçados.</p>
- <code>comando</code> para pequenos trechos de código dentro do texto.
- Deixe a paginação fluir naturalmente. NUNCA insira quebras de página artificiais como <div class="pagebreak"></div> entre seções. Organize o conteúdo exclusivamente com títulos estruturados (<h2>, <h3>) e parágrafos, permitindo que a paginação seja fluida e automática sem gerar páginas vazias.

3. CAIXAS DE DESTAQUE:
- Caixa Geral/Card: <div class="card">Seu conteúdo ou síntese</div>
- Ponto-Chave/Dica (Terracota): <div class="info"><span class="tag">Ponto-Chave</span>Seu texto</div>
- Importante/Explicação (Sálvia): <div class="what"><span class="tag">Importante</span>Seu texto</div>
- Atenção (Âmbar): <div class="warn"><span class="tag">Atenção</span>Seu texto</div>
- Alerta Crítico (Vermelho terroso): <div class="crit"><span class="tag">Cuidado</span>Seu texto</div>

4. TABELAS (Classe "lines"):
<table class="lines">
  <thead>
    <tr><th>Coluna 1</th><th>Coluna 2</th></tr>
  </thead>
  <tbody>
    <tr><td class="code-cell">termo</td><td>Descrição</td></tr>
  </tbody>
</table>

5. BLOCOS DE CÓDIGO:
Envolva blocos de código com <pre class="codewrap"><code>...</code></pre>, usando &lt; e &gt; no HTML do código.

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

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.`,
    css: `body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 10pt;
      line-height: 1.62;
      color: #292524;
      margin: 0;
      padding: 28px;
      background-color: #FFFDF9;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 850px;
        margin: 20px auto;
        box-shadow: 0 12px 32px rgba(28, 25, 23, 0.06);
        border: 1px solid #E6E0D6;
        border-radius: 8px;
        background-color: #FFFDF9;
      }
      html { background-color: #F3EFE9; }
    }
    @media print {
      body {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background-color: #ffffff !important;
        box-shadow: none !important;
        border: none !important;
        border-radius: 0 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .card, .info, .what, .warn, .crit {
        box-shadow: none !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      table, table.lines {
        box-shadow: none !important;
        border: 1px solid #D6CEC2 !important;
      }
      table th, table td {
        padding: 6px 9px !important;
      }
    }
    h1 {
      font-family: 'Newsreader', 'Playfair Display', Georgia, serif;
      font-size: 24pt;
      font-weight: 700;
      color: #1C1917;
      letter-spacing: -0.02em;
      border-bottom: 2px solid #C2592B;
      padding-bottom: 8px;
      margin: 0 0 16px 0;
      line-height: 1.18;
    }
    h2 {
      font-family: 'Newsreader', 'Playfair Display', Georgia, serif;
      font-size: 14.5pt;
      font-weight: 700;
      color: #1C1917;
      margin: 22px 0 10px 0;
      padding-bottom: 4px;
      border-bottom: 1px solid #E6E0D6;
      page-break-after: avoid;
      break-after: avoid;
    }
    h3 {
      font-family: 'Inter', sans-serif;
      font-size: 11pt;
      font-weight: 700;
      color: #44403C;
      margin: 16px 0 6px 0;
      page-break-after: avoid;
      break-after: avoid;
    }
    p {
      margin: 0 0 10px 0;
      color: #292524;
    }
    ul, ol {
      margin: 8px 0 12px 0;
      padding-left: 20px;
    }
    li {
      margin-bottom: 4px;
    }
    .card {
      background-color: #FAF8F5;
      border: 1px solid #E6E0D6;
      border-radius: 8px;
      padding: 14px 16px;
      margin: 14px 0;
    }
    .info, .what, .warn, .crit {
      padding: 12px 16px;
      margin: 14px 0;
      border-radius: 0 8px 8px 0;
      border-left: 4px solid;
    }
    .info {
      background-color: #FAF2EC;
      border-left-color: #C2592B;
      color: #292524;
    }
    .what {
      background-color: #F0F7F2;
      border-left-color: #15803D;
      color: #14532D;
    }
    .warn {
      background-color: #FEF7EC;
      border-left-color: #D97706;
      color: #78350F;
    }
    .crit {
      background-color: #FDF2F2;
      border-left-color: #B91C1C;
      color: #7F1D1D;
    }
    .tag {
      display: inline-block;
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 2px 8px;
      border-radius: 999px;
      margin-right: 8px;
      color: #FFFDF9;
      background-color: #1C1917;
    }
    .info .tag { background-color: #C2592B; }
    .what .tag { background-color: #15803D; }
    .warn .tag { background-color: #D97706; }
    .crit .tag { background-color: #B91C1C; }
    table, table.lines {
      width: 100%;
      border-collapse: collapse;
      margin: 14px 0;
      font-size: 9.5pt;
      border: 1px solid #E6E0D6;
    }
    table th, table td {
      padding: 8px 10px;
      border: 1px solid #E6E0D6;
      text-align: left;
      vertical-align: top;
    }
    table th {
      background-color: #FAF6F0;
      color: #1C1917;
      font-weight: 700;
      font-size: 8.5pt;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    table tr:nth-child(even) td {
      background-color: #FCFBF8;
    }
    code {
      font-family: 'Fira Code', monospace;
      font-size: 8.5pt;
      background-color: #F3EFE9;
      color: #9A3412;
      padding: 2px 5px;
      border-radius: 4px;
    }
    .codewrap, pre {
      font-family: 'Fira Code', monospace;
      font-size: 8.5pt;
      background-color: #FAF8F5;
      border: 1px solid #E6E0D6;
      border-radius: 8px;
      padding: 12px 14px;
      overflow-x: auto;
      margin: 12px 0;
      color: #1C1917;
    }
    .codewrap .k { color: #9A3412; font-weight: 600; }
    .codewrap .s { color: #15803D; }
    .codewrap .c { color: #78716C; font-style: italic; }
    .codewrap .f { color: #1D4ED8; }
    .codewrap .n { color: #B45309; }
    .pagebreak { page-break-before: always; break-before: page; clear: both; }`
  },
  'mindmap-editorial': {
    prompt: `Você é um especialista em desenvolvimento web e design editorial de materiais de estudo. Vou te fornecer um assunto ou anotações brutas, e você deve transformá-las em um arquivo HTML completo estruturado em forma de Mapa Mental editorial limpo, pronto para visualização e conversão em PDF.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA DO MAPA MENTAL:
- Um contêiner geral: <div class="mindmap-container">
- Coluna da esquerda: <div class="mindmap-column column-left"> contendo de 2 a 3 nós (<div class="mindmap-node node-pink">, <div class="mindmap-node node-green"> ou <div class="mindmap-node node-purple">).
- Nó central: <div class="mindmap-center"><div class="center-icon">✦</div><h1>TÍTULO CENTRAL</h1></div>
- Coluna da direita: <div class="mindmap-column column-right"> contendo de 2 a 3 nós (<div class="mindmap-node node-orange">, <div class="mindmap-node node-blue"> ou <div class="mindmap-node node-yellow">).

2. ELEMENTOS PERMITIDOS NO HTML:
- Cada nó deve ter um título curto <h2> e um parágrafo descritivo <p> ou lista concisa.
- Deixe o layout distribuir o conteúdo de forma compacta e fluida. NUNCA insira quebras de página artificiais como <div class="pagebreak"></div> entre seções ou nós; mantenha os ramos agrupados harmonicamente sem criar páginas vazias.

HTML BASE QUE VOCÊ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Mapa Mental Editorial</title>
</head>
<body>

  <!-- Insira a estrutura do mapa mental aqui -->

</body>
</html>

Retorne APENAS o código HTML completo final, sem blocos de texto explicativos adicionais fora do código.`,
    css: `@page {
      size: A4 landscape;
      margin: 10mm;
    }
    body {
      font-family: 'Inter', -apple-system, sans-serif;
      font-size: 10pt;
      line-height: 1.45;
      color: #1C1917;
      margin: 0;
      padding: 0;
      background-color: #FAF8F5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 1120px;
        margin: 20px auto;
        padding: 24px;
        box-shadow: 0 10px 28px rgba(28, 25, 23, 0.06);
        border-radius: 12px;
        border: 1px solid #E6E0D6;
        background-color: #FAF8F5;
      }
      html { background-color: #F3EFE9; }
    }
    @media print {
      body {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background-color: #ffffff !important;
        box-shadow: none !important;
        border: none !important;
      }
      .mindmap-container {
        height: auto !important;
        min-height: 600px !important;
        padding: 10px 0 !important;
      }
      .mindmap-node, .mindmap-center {
        box-shadow: none !important;
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }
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
      min-width: 160px;
      min-height: 104px;
      background-color: #C2592B;
      border: 1px solid #9A3412;
      box-shadow: 0 10px 24px rgba(194, 89, 43, 0.24);
      border-radius: 14px;
      padding: 16px 12px;
      text-align: center;
      z-index: 10;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      resize: both;
      overflow: auto;
    }
    .mindmap-center .center-icon { font-size: 20pt; margin-bottom: 4px; color: #FFFDF9; }
    .mindmap-center h1 {
      font-family: 'Newsreader', 'Playfair Display', Georgia, serif;
      font-size: 13pt;
      margin: 0;
      font-weight: 700;
      color: #FFFDF9;
      line-height: 1.25;
    }
    .mindmap-node {
      background-color: #FFFDF9;
      border: 1px solid #E6E0D6;
      border-left: 4px solid #C2592B;
      box-shadow: 0 4px 14px rgba(28, 25, 23, 0.05);
      border-radius: 10px;
      padding: 11px 14px;
      position: relative;
      min-width: 150px;
      min-height: 80px;
      overflow: auto;
      resize: both;
      box-sizing: border-box;
    }
    .mindmap-node h2 {
      font-family: 'Newsreader', Georgia, serif;
      font-size: 10.5pt;
      margin: 0 0 4px 0;
      font-weight: 700;
      color: #1C1917;
    }
    .mindmap-node p {
      font-size: 8.5pt;
      margin: 0 0 6px 0;
      line-height: 1.4;
      color: #57534E;
    }
    .mindmap-node p:last-child { margin-bottom: 0; }
    .node-pink { border-left-color: #C2592B; background-color: #FFFDF9; }
    .node-green { border-left-color: #15803D; background-color: #F9FCFA; }
    .node-orange { border-left-color: #D97706; background-color: #FFFDF9; }
    .node-blue { border-left-color: #0369A1; background-color: #F8FBFE; }
    .node-purple { border-left-color: #7C3AED; background-color: #FCF9FF; }
    .node-yellow { border-left-color: #B45309; background-color: #FEFDF8; }
    .mindmap-node .card {
      padding: 6px 8px;
      margin: 6px 0;
      border-radius: 6px;
      border: 1px solid #E6E0D6;
      background-color: #FAF8F5;
      font-size: 7.5pt;
    }
    .mindmap-node .info, .mindmap-node .what, .mindmap-node .warn, .mindmap-node .crit {
      padding: 6px 8px;
      margin: 6px 0;
      border-radius: 6px;
      border-left: 3px solid #C2592B;
      background-color: #FAF2EC;
      font-size: 7.5pt;
    }
    .mindmap-node .warn { border-left-color: #D97706; background-color: #FEF7EC; }
    .mindmap-node .crit { border-left-color: #B91C1C; background-color: #FDF2F2; }
    .mindmap-node table {
      width: 100%;
      border-collapse: collapse;
      margin: 6px 0;
      font-size: 7.5pt;
    }
    .mindmap-node table th, .mindmap-node table td {
      padding: 3px 5px;
      border: 1px solid #E6E0D6;
      text-align: left;
    }
    .mindmap-node code {
      font-family: 'Fira Code', monospace;
      background-color: #F3EFE9;
      color: #9A3412;
      padding: 1px 4px;
      border-radius: 3px;
      font-size: 7.5pt;
    }
    .mindmap-node::after {
      content: '';
      position: absolute;
      top: 50%;
      width: 140px;
      height: 1.5px;
      background-color: #D6CEC2;
      z-index: 1;
    }
    .column-left .mindmap-node::after { right: -142px; }
    .column-right .mindmap-node::after { left: -142px; }
    .pagebreak { page-break-before: always; break-before: page; clear: both; }`
  }
};

// Alias editorial para executive (tema editorial serifado) garantindo compatibilidade total
THEME_CONFIGS.editorial = THEME_CONFIGS.executive;

export const FLASHCARD_STYLES = `
/* Flashcards Base & Print Styles */
.flashcard-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  margin: 16px 0;
}
.flashcard {
  background-color: transparent;
  width: 100%;
  height: 200px;
  perspective: 1000px;
  cursor: pointer;
  user-select: none;
}
.flashcard-inner {
  position: relative;
  width: 100%;
  height: 100%;
  text-align: center;
  transition: transform 0.6s cubic-bezier(0.4, 0.2, 0.2, 1);
  transform-style: preserve-3d;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border-radius: 8px;
}
.flashcard.flipped .flashcard-inner,
.flashcard[data-flipped="true"] .flashcard-inner {
  transform: rotateY(180deg);
}
.flashcard-front, .flashcard-back {
  position: absolute;
  width: 100%;
  height: 100%;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  box-sizing: border-box;
}
.flashcard-front {
  background-color: #ffffff;
  color: #1e293b;
}
.flashcard-front::before {
  content: 'Q';
  position: absolute;
  top: 10px;
  left: 10px;
  font-weight: 800;
  color: #38bdf8;
  font-size: 1.25rem;
  opacity: 0.6;
}
.flashcard-back {
  background-color: #f8fafc;
  color: #0f172a;
  transform: rotateY(180deg);
  border-color: #bae6fd;
}
.flashcard-back::before {
  content: 'R';
  position: absolute;
  top: 10px;
  left: 10px;
  font-weight: 800;
  color: #10b981;
  font-size: 1.25rem;
  opacity: 0.6;
}
.flashcard-text {
  font-size: 1.1rem;
  font-weight: 600;
  line-height: 1.4;
}
@media print {
  .flashcard-container {
    display: grid !important;
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 8mm !important;
    padding: 0 !important;
    margin: 12px 0 !important;
  }
  .flashcard {
    height: auto !important;
    min-height: 48mm !important;
    perspective: none !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
    margin-bottom: 6mm !important;
    border: 1px solid #cbd5e1 !important;
    border-radius: 6px !important;
    background: #ffffff !important;
    box-shadow: none !important;
  }
  .flashcard-inner {
    position: static !important;
    width: 100% !important;
    height: auto !important;
    transform: none !important;
    transform-style: flat !important;
    box-shadow: none !important;
    display: flex !important;
    flex-direction: column !important;
  }
  .flashcard.flipped .flashcard-inner,
  .flashcard[data-flipped="true"] .flashcard-inner {
    transform: none !important;
  }
  .flashcard-front, .flashcard-back {
    position: static !important;
    width: 100% !important;
    height: auto !important;
    transform: none !important;
    backface-visibility: visible !important;
    -webkit-backface-visibility: visible !important;
    padding: 8px 12px !important;
    box-sizing: border-box !important;
    text-align: left !important;
    display: block !important;
  }
  .flashcard-front {
    background-color: #f8fafc !important;
    border: none !important;
    border-bottom: 1px dashed #cbd5e1 !important;
    border-radius: 6px 6px 0 0 !important;
    color: #1e293b !important;
  }
  .flashcard-front::before {
    content: "PERGUNTA:" !important;
    position: static !important;
    font-size: 9px !important;
    font-weight: 700 !important;
    letter-spacing: 0.05em !important;
    color: #0284c7 !important;
    display: block !important;
    margin-bottom: 3px !important;
    opacity: 1 !important;
  }
  .flashcard-back {
    background-color: #ffffff !important;
    border: none !important;
    border-radius: 0 0 6px 6px !important;
    color: #0f172a !important;
  }
  .flashcard-back::before {
    content: "RESPOSTA:" !important;
    position: static !important;
    font-size: 9px !important;
    font-weight: 700 !important;
    letter-spacing: 0.05em !important;
    color: #10b981 !important;
    display: block !important;
    margin-bottom: 3px !important;
    opacity: 1 !important;
  }
  .flashcard-text {
    font-size: 10pt !important;
    font-weight: 500 !important;
    line-height: 1.35 !important;
  }
}
`;

// Anexa estilos de flashcards para todos os temas
Object.values(THEME_CONFIGS).forEach(cfg => {
  if (!cfg.css.includes(".flashcard-container")) {
    cfg.css += FLASHCARD_STYLES;
  }
});

export const FORMAT_THEMES = {
  pdf: [
    { value: 'editorial-warm', label: 'Editorial Quente', accent: '#C2592B', bg: '#FFFDF9' },
    { value: 'classic', label: 'Clássico', accent: '#0d2b45', bg: '#faf9f6' },
    { value: 'minimalist', label: 'Minimalista', accent: '#1e293b', bg: '#ffffff' },
    { value: 'executive', label: 'Executivo', accent: '#1e3a8a', bg: '#ffffff' },
    { value: 'notebook', label: 'Caderno', accent: '#d97706', bg: '#fffbeb' },
    { value: 'timeline', label: 'Linha do Tempo', accent: '#4f46e5', bg: '#f8fafc' }
  ],
  mindmap: [
    { value: 'mindmap-editorial', label: 'Editorial', accent: '#C2592B', bg: '#FAF8F5' },
    { value: 'mindmap', label: 'Neo-Brutalista', accent: '#0f172a', bg: '#fdfdfb' }
  ]
};

export const SAMPLE_STUDY_SHEET = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Manual do PrintWeb - Como Usar</title>
</head>
<body>

  <h1>MANUAL DO PRINTWEB</h1>
  
  <div class="info">
    <span class="tag">Bem-vindo</span>
    Bem-vindo ao PrintWeb, o seu editor inteligente para criação de materiais de estudo! Com o poder da Inteligência Artificial, você pode transformar anotações bagunçadas em resumos perfeitos, flashcards, mapas mentais e PDFs prontos para impressão.
  </div>

  <h2>1 · Como Funciona o Editor</h2>
  <p>
    Do lado esquerdo, você tem um poderoso <strong>Editor de Código/Visual</strong>. Do lado direito, você tem o <strong>Preview em Tempo Real</strong>. O que você escreve e formata no editor aparece instantaneamente na visualização final, exatamente como será impresso.
  </p>

  <div class="what">
    <span class="tag">Dica de Produtividade</span>
    Você pode usar atalhos de teclado! Pressione <code>Ctrl + S</code> para salvar seu documento na nuvem e <code>Ctrl + P</code> para imprimir ou salvar como PDF direto pelo navegador.
  </div>

  <h2>2 · Assistente de Inteligência Artificial</h2>
  <p>
    Na barra lateral esquerda, acesse a aba <strong>IA</strong> para utilizar o nosso assistente. Você pode gerar resumos, formatar anotações ou criar flashcards e quizzes.
  </p>
  <div class="info">
    <span class="tag">IA Externa</span>
    O PrintWeb possui um recurso incrível de <strong>Exportação de Prompt</strong>! Se preferir usar o seu próprio ChatGPT ou Claude, basta clicar no botão <strong>"Copiar Prompt"</strong> na aba IA. O sistema criará um comando super otimizado ensinando a IA externa a formatar o seu texto com as regras exatas do seu tema. É só copiar, colar lá e trazer o resultado (HTML) de volta pro editor!
  </div>

  <h2>3 · Temas e Mapas Mentais</h2>
  <table class="lines">
    <thead>
      <tr>
        <th>Recurso</th>
        <th>Descrição</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Formatos</strong></td>
        <td>Alterne entre o formato de "Documento" (A4 vertical) ou "Mapa Mental" (A4 paisagem) no menu superior.</td>
      </tr>
      <tr>
        <td><strong>Temas Visuais</strong></td>
        <td>Escolha entre Clássico, Minimalista, Executivo, Caderno Pautado, ou Linha do Tempo para deixar o seu material com a sua cara.</td>
      </tr>
      <tr>
        <td><strong>Componentes Prontos</strong></td>
        <td>Na aba de Componentes, insira blocos pré-fabricados (como caixas de atenção e tabelas) com apenas um clique!</td>
      </tr>
    </tbody>
  </table>

  <div class="warn">
    <span class="tag">Atenção</span>
    Se você mudar o <strong>Formato</strong> de Documento para Mapa Mental (ou vice-versa), o PrintWeb carregará um template padrão. Certifique-se de salvar suas alterações antes de trocar de formato!
  </div>

  <h2>4 · Organização e Histórico</h2>
  <p>
    Ao clicar em <strong>Salvar (Ctrl+S)</strong>, seu material fica guardado no banco de dados. Acesse o menu lateral de arquivos para ver seu histórico. Deletou sem querer? Use a opção de <strong>Desfazer</strong> para restaurar o último documento apagado.
  </p>

</body>
</html>`;

export const SAMPLE_MINDMAP = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Mapa Mental - React Hooks</title>
</head>
<body>

  <div class="mindmap-container">
    <!-- Coluna Esquerda -->
    <div class="mindmap-column column-left">
      <div class="mindmap-node node-pink">
        <h2>useState 🧪</h2>
        <p>Permite adicionar estado local a componentes funcionais.</p>
        <code>const [state, setState] = useState(initial);</code>
      </div>
      
      <div class="mindmap-node node-purple">
        <h2>useContext 🌐</h2>
        <p>Acessa valores de Contextos React diretamente sem encadeamento de propriedades (prop drilling).</p>
        <code>const value = useContext(MyContext);</code>
      </div>
    </div>

    <!-- Centro -->
    <div class="mindmap-center">
      <div class="center-icon">⚡</div>
      <h1>REACT HOOKS</h1>
    </div>

    <!-- Coluna Direita -->
    <div class="mindmap-column column-right">
      <div class="mindmap-node node-green">
        <h2>useEffect 🔄</h2>
        <p>Executa efeitos colaterais (chamadas de API, inscrições, manipulação do DOM).</p>
        <div class="info"><span class="tag">Dica</span>Limpe efeitos retornando uma função!</div>
      </div>
      
      <div class="mindmap-node node-orange">
        <h2>useMemo / useCallback 🚀</h2>
        <p><strong>useMemo:</strong> Memoriza valores calculados.</p>
        <p><strong>useCallback:</strong> Memoriza instâncias de funções para otimizar re-renderizações.</p>
      </div>
    </div>
  </div>

</body>
</html>`;
