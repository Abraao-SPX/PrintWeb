/* ==========================================================================
   LÃ“GICA DO FRONT-END - FÃBRICA DE PDFs COM AUTENTICAÃ‡ÃƒO INTEGRADA
   ========================================================================== */

// 1. CONSTANTES E ESTADOS GLOBAIS
if (typeof lucide === 'undefined') {
  window.lucide = {
    createIcons: () => console.warn('Lucide nÃ£o foi carregado corretamente.')
  };
}
const THEME_CONFIGS = {
  classic: {
    prompt: `VocÃª Ã© um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotaÃ§Ãµes brutas, e vocÃª deve transformÃ¡-las em um arquivo HTML completo, pronto para ser convertido em PDF pelo wkhtmltopdf.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS:
Use exatamente a estrutura HTML e CSS do tema clÃ¡ssico.
- Cor Principal (Azul Escuro): #0d2b45 (use para h1, h2, h3, cabeÃ§alhos de tabela e tags de info).
- Cor de Destaque (Dourado): #e0a82e (use para a linha debaixo do h1, borda esquerda do h2 e links).
- Fundo do cÃ³digo: #f6f8fa.
- Tamanho da fonte do body: 10.5pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>TÃ­tulo do Documento</h1> (Apenas um por documento).
- <h2>X Â· TÃ­tulo da SeÃ§Ã£o</h2> (Sempre numerado, ex: "1 Â· IntroduÃ§Ã£o", "2 Â· PrÃ¡tica").
- <h3>SubtÃ­tulo</h3> (Sem a barra dourada lateral).
- <p>ParÃ¡grafos normais, justificados.</p>
- <code>comando</code> para pequenos trechos de cÃ³digo dentro do texto.
- <div class="pagebreak"></div> para forÃ§ar quebras de pÃ¡gina entre grandes seÃ§Ãµes de conteÃºdo.

3. CAIXAS DE DESTAQUE:
- InformaÃ§Ã£o/Dica (Azul): <div class="info"><span class="tag">Dica</span>Seu texto</div>
- Sucesso/ExplicaÃ§Ã£o (Verde): <div class="what"><span class="tag">Importante</span>Seu texto</div>
- AtenÃ§Ã£o/Cuidado (Amarela): <div class="warn"><span class="tag">AtenÃ§Ã£o</span>Seu texto</div>
- Alerta CrÃ­tico (Vermelha): <div class="crit"><span class="tag">Cuidado</span>Seu texto</div>

4. TABELAS (Classe "lines"):
Use para listar termos, comandos ou rotas.
<table class="lines">
  <thead>
    <tr><th>Coluna 1</th><th>Coluna 2</th></tr>
  </thead>
  <tbody>
    <tr><td class="code-cell">texto_codigo</td><td>DescriÃ§Ã£o</td></tr>
  </tbody>
</table>

5. BLOCOS DE CÃ“DIGO (Syntax Highlighting Manual):
Sempre envolva blocos de cÃ³digo com a classe "codewrap". Pinte os elementos do cÃ³digo manualmente usando:
- <span class="k">palavra-chave</span> (para: const, function, return, let, class, if, import, etc.)
- <span class="s">"texto/string"</span> (para strings)
- <span class="c">// comentÃ¡rio</span> (para comentÃ¡rio)
- <span class="f">nomeFuncao</span> (para chamadas de funÃ§Ã£o)
- <span class="n">123</span> (para nÃºmeros)
* IMPORTANTE: No HTML do cÃ³digo, substitua < por &lt; e > por &gt; para nÃ£o quebrar o arquivo.

HTML BASE QUE VOCÃŠ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
</head>
<body>

  <!-- Insira o conteÃºdo estruturado aqui -->

</body>
</html>

Retorne APENAS o cÃ³digo HTML completo final, sem blocos de texto explicativos adicionais fora do cÃ³digo.

Aqui estÃ¡ o assunto/conteÃºdo que vocÃª deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÃ‡Ã•ES OU ASSUNTO AQUI]`,
    css: `body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 11pt;
      line-height: 1.7;
      color: #1a202c;
      margin: 0;
      padding: 40px;
      background-color: #faf9f6;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 850px;
        margin: 30px auto;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
        border-radius: 12px;
        background-color: #faf9f6;
      }
      html { background-color: #e2e8f0; }
    }
    h1 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 28pt;
      color: #0f172a;
      border-bottom: 4px solid #d4af37;
      padding-bottom: 10px;
      margin-top: 0;
      margin-bottom: 24pt;
      text-align: center;
      text-transform: uppercase;
      letter-spacing: 2px;
    }
    h2 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 18pt;
      color: #1e293b;
      margin-top: 24pt;
      margin-bottom: 12pt;
      padding-left: 12px;
      border-left: 4px solid #d4af37;
    }
    h3 {
      font-size: 14pt;
      color: #334155;
      margin-top: 18pt;
      margin-bottom: 8pt;
      font-weight: 600;
    }
    p { margin-top: 0; margin-bottom: 12pt; text-align: justify; }
    strong { color: #0f172a; font-weight: 700; }
    a { color: #2563eb; text-decoration: none; border-bottom: 1px dotted #2563eb; }
    code {
      font-family: 'Fira Code', Consolas, monospace;
      background-color: #f1f5f9;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.9em;
      color: #0f172a;
    }
    .codewrap {
      background-color: #0f172a;
      color: #f8fafc;
      padding: 15px;
      border-radius: 8px;
      overflow-x: auto;
      font-family: 'Fira Code', Consolas, monospace;
      font-size: 9.5pt;
      margin-bottom: 16pt;
      box-shadow: inset 0 2px 4px rgba(0,0,0,0.3);
    }
    .codewrap .k { color: #c678dd; font-weight: bold; }
    .codewrap .s { color: #98c379; }
    .codewrap .c { color: #5c6370; font-style: italic; }
    .codewrap .f { color: #61afef; }
    .codewrap .n { color: #d19a66; }
    .info, .what, .warn, .crit {
      padding: 16px 20px;
      margin-bottom: 16pt;
      border-radius: 8px;
      break-inside: avoid;
      page-break-inside: avoid;
      box-shadow: 0 4px 6px rgba(0,0,0,0.02);
      border-left: 5px solid;
    }
    .info { background-color: #eff6ff; border-left-color: #3b82f6; color: #1e3a8a; }
    .what { background-color: #f0fdf4; border-left-color: #22c55e; color: #14532d; }
    .warn { background-color: #fefce8; border-left-color: #eab308; color: #713f12; }
    .crit { background-color: #fef2f2; border-left-color: #ef4444; color: #7f1d1d; }
    .tag {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 12px;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
      margin-right: 12px;
      color: white;
      letter-spacing: 0.5px;
    }
    .info .tag { background: linear-gradient(135deg, #3b82f6, #2563eb); }
    .what .tag { background: linear-gradient(135deg, #22c55e, #16a34a); }
    .warn .tag { background: linear-gradient(135deg, #eab308, #ca8a04); }
    .crit .tag { background: linear-gradient(135deg, #ef4444, #dc2626); }
    table.lines {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16pt;
      background-color: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 0 0 1px #e2e8f0;
    }
    table.lines th {
      background-color: #0f172a;
      color: white;
      padding: 12px;
      text-align: left;
      font-weight: 600;
    }
    table.lines td {
      padding: 12px;
      border-bottom: 1px solid #e2e8f0;
    }
    table.lines tr:last-child td { border-bottom: none; }
    table.lines tr:nth-child(even) { background-color: #f8fafc; }
    .pagebreak { page-break-before: always; clear: both; }`
  },
  minimalist: {
    prompt: `VocÃª Ã© um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotaÃ§Ãµes brutas, e vocÃª deve transformÃ¡-las em um arquivo HTML completo, pronto para ser convertido em PDF.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA MINIMALISTA):
Use a estrutura HTML com design limpo, moderno e minimalista.
- Cor Principal (Slate): #0f172a (use para h1, h2, h3, cabeÃ§alhos de tabela).
- Cor de Destaque (Teal): #0d9488 (use para a linha debaixo do h1, borda esquerda do h2, links e tags de info).
- Fundo do cÃ³digo: #f8fafc.
- Tipografia moderna sem serifa (Outfit, Inter).
- Tamanho da fonte do body: 10.5pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>TÃ­tulo do Documento</h1> (Apenas um por documento).
- <h2>X Â· TÃ­tulo da SeÃ§Ã£o</h2> (Sempre numerado, ex: "1 Â· IntroduÃ§Ã£o", "2 Â· PrÃ¡tica").
- <h3>SubtÃ­tulo</h3> (Sem borda lateral).
- <p>ParÃ¡grafos normais, justificados.</p>
- <code>comando</code> para trechos curtos.
- <div class="pagebreak"></div> para quebras de pÃ¡gina.

3. CAIXAS DE DESTAQUE (Formatadas com bordas finas e fundos suaves):
- InformaÃ§Ã£o/Dica (Teal): <div class="info"><span class="tag">Dica</span>Seu texto</div>
- Sucesso/ExplicaÃ§Ã£o (Verde): <div class="what"><span class="tag">Importante</span>Seu texto</div>
- AtenÃ§Ã£o/Cuidado (Amarela): <div class="warn"><span class="tag">AtenÃ§Ã£o</span>Seu texto</div>
- Alerta CrÃ­tico (Vermelha): <div class="crit"><span class="tag">Cuidado</span>Seu texto</div>

4. TABELAS (Classe "lines"):
Use para listar termos, comandos ou rotas.
<table class="lines">
  <thead>
    <tr><th>Coluna 1</th><th>Coluna 2</th></tr>
  </thead>
  <tbody>
    <tr><td class="code-cell">texto_codigo</td><td>DescriÃ§Ã£o</td></tr>
  </tbody>
</table>

5. BLOCOS DE CÃ“DIGO (Syntax Highlighting Manual):
Sempre envolva blocos de cÃ³digo com a classe "codewrap". Pinte os elementos do cÃ³digo manualmente usando:
- <span class="k">palavra-chave</span> (ex: const, function, return, let, class, if, import, etc.)
- <span class="s">"texto/string"</span> (para strings)
- <span class="c">// comentÃ¡rio</span> (para comentÃ¡rio)
- <span class="f">nomeFuncao</span> (para chamadas de funÃ§Ã£o)
- <span class="n">123</span> (para nÃºmeros)

HTML BASE QUE VOCÃŠ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
</head>
<body>

  <!-- Insira o conteÃºdo estruturado aqui -->

</body>
</html>

Retorne APENAS o cÃ³digo HTML completo final, sem blocos de texto explicativos adicionais fora do cÃ³digo.

Aqui estÃ¡ o assunto/conteÃºdo que vocÃª deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÃ‡Ã•ES OU ASSUNTO AQUI]`,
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
    h1 {
      font-size: 32pt;
      color: #000000;
      border-bottom: 2px solid #000000;
      padding-bottom: 15px;
      margin-top: 0;
      margin-bottom: 40pt;
      font-weight: 800;
      letter-spacing: -1px;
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
    }
    h3 {
      font-size: 13pt;
      color: #333333;
      margin-top: 20pt;
      margin-bottom: 10pt;
      font-weight: 600;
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
    .info, .what, .warn, .crit {
      padding: 20px;
      margin-bottom: 20pt;
      border: 1px solid #eaeaea;
      border-radius: 0px;
      background-color: #ffffff;
      break-inside: avoid;
    }
    .info { border-left: 4px solid #00897b; }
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
    .info .tag { color: #00897b; }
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
    .pagebreak { page-break-before: always; clear: both; }`
  },
  executive: {
    prompt: `VocÃª Ã© um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotaÃ§Ãµes brutas, e vocÃª deve transformÃ¡-las em um arquivo HTML completo, pronto para ser convertido em PDF.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA EXECUTIVO):
Use a estrutura HTML com design corporativo e editorial clÃ¡ssico.
- Cor Principal (Borgonha): #581c20 (use para h1, h2, h3, cabeÃ§alhos de tabela, e tags de destaque).
- Cor de Destaque (Cinza Escuro): #6b7280 (use para bordas e links).
- Fundo do cÃ³digo: #f9fafb.
- Tipografia: Serifada clÃ¡ssica e formal (Georgia, Times New Roman).
- Tamanho da fonte do body: 11pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>TÃ­tulo do Documento</h1> (Apenas um por documento, centralizado).
- <h2>X Â· TÃ­tulo da SeÃ§Ã£o</h2> (Sempre numerado, ex: "1 Â· IntroduÃ§Ã£o", "2 Â· PrÃ¡tica").
- <h3>SubtÃ­tulo</h3> (ItÃ¡lico).
- <p>ParÃ¡grafos normais com recuo no inÃ­cio da linha (text-indent).</p>
- <code>comando</code> para trechos curtos.
- <div class="pagebreak"></div> para quebras de pÃ¡gina.

3. CAIXAS DE DESTAQUE:
- InformaÃ§Ã£o/Dica (Borgonha): <div class="info"><span class="tag">Dica</span>Seu texto</div>
- Sucesso/ExplicaÃ§Ã£o (Cinza): <div class="what"><span class="tag">Importante</span>Seu texto</div>
- AtenÃ§Ã£o/Cuidado (Amarela): <div class="warn"><span class="tag">AtenÃ§Ã£o</span>Seu texto</div>
- Alerta CrÃ­tico (Vermelha): <div class="crit"><span class="tag">Cuidado</span>Seu texto</div>

4. TABELAS (Classe "lines"):
Use para listar termos, comandos ou rotas.
<table class="lines">
  <thead>
    <tr><th>Coluna 1</th><th>Coluna 2</th></tr>
  </thead>
  <tbody>
    <tr><td class="code-cell">texto_codigo</td><td>DescriÃ§Ã£o</td></tr>
  </tbody>
</table>

5. BLOCOS DE CÃ“DIGO (Syntax Highlighting Manual):
Sempre envolva blocos de cÃ³digo com a classe "codewrap". Pinte os elementos do cÃ³digo manualmente usando:
- <span class="k">palavra-chave</span>
- <span class="s">"texto/string"</span>
- <span class="c">// comentÃ¡rio</span>
- <span class="f">nomeFuncao</span>
- <span class="n">123</span>

HTML BASE QUE VOCÃŠ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
</head>
<body>

  <!-- Insira o conteÃºdo estruturado aqui -->

</body>
</html>

Retorne APENAS o cÃ³digo HTML completo final, sem blocos de texto explicativos adicionais fora do cÃ³digo.

Aqui estÃ¡ o assunto/conteÃºdo que vocÃª deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÃ‡Ã•ES OU ASSUNTO AQUI]`,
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
    .info, .what, .warn, .crit {
      padding: 15px;
      margin-bottom: 15pt;
      border: 1px solid;
      background-color: #ffffff;
      box-shadow: 2px 2px 0px rgba(0,0,0,0.1);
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
    .pagebreak { page-break-before: always; clear: both; }`
  },
  notebook: {
    prompt: `VocÃª Ã© um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotaÃ§Ãµes brutas, e vocÃª deve transformÃ¡-las em um arquivo HTML completo, pronto para ser convertido em PDF pelo wkhtmltopdf.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA CADERNO PAUTADO):
Use a estrutura HTML com design informal de caderno pautado (linhas de fundo).
- Cor Principal (Azul de Caneta): #1d4ed8 (use para h2, h3, cabeÃ§alhos de tabela).
- TÃ­tulo principal: #0f172a.
- Texto normal: #1e3a8a (azul escuro de caneta esferogrÃ¡fica).
- Fundo da folha: Papel pautado branco com linhas azuis horizontais finas (#e2e8f0) a cada 24px e uma linha de margem vermelha vertical Ã  esquerda (#f87171) a 80px da borda.
- Tamanho da fonte do body: 11pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>TÃ­tulo do Documento</h1> (Apenas um por documento).
- <h2>X Â· TÃ­tulo da SeÃ§Ã£o</h2> (Sempre numerado, ex: "1 Â· IntroduÃ§Ã£o", "2 Â· PrÃ¡tica").
- <h3>SubtÃ­tulo</h3> (Sublinhado).
- <p>ParÃ¡grafos normais, justificados, posicionados Ã  direita da margem vermelha.</p>
- <code>comando</code> para pequenos trechos de cÃ³digo.
- <div class="pagebreak"></div> para forÃ§ar quebras de pÃ¡gina.

3. CAIXAS DE DESTAQUE (Post-it / Sticky Notes):
Estilizadas como post-its de anotaÃ§Ã£o colados sobre a folha, levemente inclinados e com sombras suaves.
- InformaÃ§Ã£o/Dica (Amarelo Post-it): <div class="info"><span class="tag">Dica</span>Seu texto</div>
- Sucesso/ExplicaÃ§Ã£o (Verde Post-it): <div class="what"><span class="tag">Importante</span>Seu texto</div>
- AtenÃ§Ã£o/Cuidado (Laranja Post-it): <div class="warn"><span class="tag">AtenÃ§Ã£o</span>Seu texto</div>
- Alerta CrÃ­tico (Vermelho Post-it): <div class="crit"><span class="tag">Cuidado</span>Seu texto</div>

4. TABELAS (Classe "lines"):
Use para listar termos, comandos ou rotas.
<table class="lines">
  <thead>
    <tr><th>Coluna 1</th><th>Coluna 2</th></tr>
  </thead>
  <tbody>
    <tr><td>texto_codigo</td><td>DescriÃ§Ã£o</td></tr>
  </tbody>
</table>

5. BLOCOS DE CÃ“DIGO (Syntax Highlighting Manual):
Sempre envolva blocos de cÃ³digo com a classe "codewrap". Pinte os elementos do cÃ³digo manualmente usando:
- <span class="k">palavra-chave</span> (ex: const, function, return, let, class, if, import, etc.)
- <span class="s">"texto/string"</span>
- <span class="c">// comentÃ¡rio</span>

HTML BASE QUE VOCÃŠ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
</head>
<body>

  <!-- Insira o conteÃºdo estruturado aqui -->

</body>
</html>

Retorne APENAS o cÃ³digo HTML completo final, sem blocos de texto explicativos adicionais fora do cÃ³digo.

Aqui estÃ¡ o assunto/conteÃºdo que vocÃª deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÃ‡Ã•ES OU ASSUNTO AQUI]`,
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
    h1 {
      font-size: 32pt;
      color: #b91c1c;
      margin-top: 0;
      margin-bottom: 28px;
      text-align: center;
      text-decoration: underline;
      text-decoration-style: wavy;
      text-decoration-color: #b91c1c;
      line-height: 1.2;
    }
    h2 {
      font-size: 20pt;
      color: #1d4ed8;
      margin-top: 28px;
      margin-bottom: 0px;
      background-color: #fef08a;
      display: inline-block;
      padding: 0 10px;
      transform: rotate(-1deg);
      box-shadow: 2px 2px 5px rgba(0,0,0,0.1);
    }
    h3 {
      font-size: 16pt;
      color: #0369a1;
      margin-top: 28px;
      margin-bottom: 0px;
      text-decoration: underline;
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
    .info, .what, .warn, .crit {
      padding: 15px 20px;
      margin-top: 28px;
      background-color: #fef9c3;
      box-shadow: 3px 3px 10px rgba(0,0,0,0.1);
      border-top-left-radius: 20px 50px;
      border-bottom-right-radius: 50px 20px;
      transform: rotate(0.5deg);
      position: relative;
    }
    .info::before, .what::before, .warn::before, .crit::before {
      content: 'ðŸ“Œ';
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
    .pagebreak { page-break-before: always; clear: both; }`
  },
  timeline: {
    prompt: `VocÃª Ã© um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotaÃ§Ãµes brutas, e vocÃª deve transformÃ¡-las em um arquivo HTML completo, pronto para ser convertido em PDF pelo wkhtmltopdf.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA LINHA DO TEMPO / TIMELINE):
Use a estrutura HTML com design de linha do tempo cronolÃ³gica.
- Uma linha vertical cinza (#e2e8f0) percorre a pÃ¡gina do topo ao fundo a 45px da margem esquerda.
- Os tÃ­tulos de seÃ§Ã£o (h2) atuam como marcos (milestones) da linha do tempo, com uma bolinha azul/Ã­ndigo (#4f46e5) desenhada diretamente em cima da linha vertical.
- Cor Principal (Ãndigo): #4f46e5 (use para h2, tags e links).
- Cor do Texto: #334155.
- Tamanho da fonte do body: 10.5pt.

2. ELEMENTOS PERMITIDOS NO HTML:
- <h1>TÃ­tulo do Documento</h1> (Apenas um por documento, posicionado com um emoji de alfinete 'ðŸ“Œ' no marco inicial).
- <h2>X Â· TÃ­tulo da SeÃ§Ã£o</h2> (Sempre numerado, ex: "1 Â· IntroduÃ§Ã£o", "2 Â· PrÃ¡tica").
- <h3>SubtÃ­tulo</h3>
- <p>ParÃ¡grafos normais, justificados, posicionados Ã  direita da linha do tempo.</p>
- <code>comando</code> para pequenos trechos de cÃ³digo.
- <div class="pagebreak"></div> para quebras de pÃ¡gina.

3. CAIXAS DE DESTAQUE:
Estilizadas com bordas esquerdas coloridas e fundos translÃºcidos muito limpos.
- InformaÃ§Ã£o/Dica (Azul): <div class="info"><span class="tag">Dica</span>Seu texto</div>
- Sucesso/ExplicaÃ§Ã£o (Verde): <div class="what"><span class="tag">Importante</span>Seu texto</div>
- AtenÃ§Ã£o/Cuidado (Amarela): <div class="warn"><span class="tag">AtenÃ§Ã£o</span>Seu texto</div>
- Alerta CrÃ­tico (Vermelha): <div class="crit"><span class="tag">Cuidado</span>Seu texto</div>

4. TABELAS (Classe "lines"):
Use para listar termos, comandos ou rotas.
<table class="lines">
  <thead>
    <tr><th>Coluna 1</th><th>Coluna 2</th></tr>
  </thead>
  <tbody>
    <tr><td>texto_codigo</td><td>DescriÃ§Ã£o</td></tr>
  </tbody>
</table>

5. BLOCOS DE CÃ“DIGO (Syntax Highlighting Manual):
Sempre envolva blocos de cÃ³digo com a classe "codewrap". Pinte os elementos do cÃ³digo manualmente usando:
- <span class="k">palavra-chave</span>
- <span class="s">"texto/string"</span>
- <span class="c">// comentÃ¡rio</span>

HTML BASE QUE VOCÃŠ DEVE RETORNAR:
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Material de Estudo</title>
</head>
<body>

  <!-- Insira o conteÃºdo estruturado aqui -->

</body>
</html>

Retorne APENAS o cÃ³digo HTML completo final, sem blocos de texto explicativos adicionais fora do cÃ³digo.

Aqui estÃ¡ o assunto/conteÃºdo que vocÃª deve estruturar e preencher dentro do HTML:

[COLE SUAS ANOTAÃ‡Ã•ES OU ASSUNTO AQUI]`,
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
    h1 {
      font-size: 28pt;
      color: #0f172a;
      margin-top: 0;
      margin-bottom: 40pt;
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
    h3 { font-size: 13pt; color: #475569; margin-top: 20pt; }
    p { margin-top: 0; margin-bottom: 15pt; }
    .codewrap {
      background-color: #0f172a; color: #e2e8f0;
      padding: 20px; border-radius: 12px;
      font-family: monospace; font-size: 9.5pt;
      margin-bottom: 20pt;
      box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
    }
    .info, .what, .warn, .crit {
      padding: 20px;
      margin-bottom: 20pt;
      border-radius: 12px;
      background-color: #ffffff;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
      position: relative;
      overflow: hidden;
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
    .pagebreak { page-break-before: always; clear: both; }`
  },
  mindmap: {
    prompt: `VocÃª Ã© um especialista em desenvolvimento web e design de materiais de estudo. Vou te fornecer um assunto ou anotaÃ§Ãµes brutas, e vocÃª deve transformÃ¡-las em um arquivo HTML completo estruturado em forma de Mapa Mental, pronto para ser convertido em PDF pelo wkhtmltopdf.

Siga RIGOROSAMENTE as seguintes regras de design e estrutura:

1. ESTRUTURA E CORES DO CSS (TEMA MAPA MENTAL):
Use exatamente a estrutura HTML em colunas para simular um mapa mental fÃ­sico.
- Um contÃªiner geral: <div class="mindmap-container">
- Coluna da esquerda: <div class="mindmap-column column-left"> contendo 2 a 3 nÃ³s (<div class="mindmap-node node-pink">, <div class="mindmap-node node-green"> ou <div class="mindmap-node node-purple">).
- NÃ³ central: <div class="mindmap-center"><div class="center-icon">ðŸ’¡</div><h1>TÃTULO CENTRAL</h1></div>
- Coluna da direita: <div class="mindmap-column column-right"> contendo 2 a 3 nÃ³s (<div class="mindmap-node node-orange">, <div class="mindmap-node node-blue"> ou <div class="mindmap-node node-yellow">).

2. CLASSES DE CORES DOS RAMOS (.mindmap-node):
Adicione classes de cores variadas Ã s caixas dos ramos para melhor visualizaÃ§Ã£o:
- node-pink (Rosa pastel)
- node-green (Verde pastel)
- node-orange (Laranja pastel)
- node-blue (Azul pastel)
- node-purple (Roxo pastel)
- node-yellow (Amarelo pastel)

3. ELEMENTOS PERMITIDOS NO HTML:
- Cada nÃ³ (ramificaÃ§Ã£o) deve ter um tÃ­tulo curto <h2> e um parÃ¡grafo descritivo <p> explicativo ou com tÃ³picos simples.
- Use emojis nos tÃ­tulos dos ramos para tornÃ¡-los visuais e intuitivos.
- <div class="pagebreak"></div> para quebras de pÃ¡gina caso o mapa mental precise de uma nova pÃ¡gina (folha A4) para continuar outro assunto.

HTML BASE QUE VOCÃŠ DEVE RETORNAR:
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

Retorne APENAS o cÃ³digo HTML completo final, sem blocos de texto explicativos adicionais fora do cÃ³digo.

Aqui estÃ¡ o assunto/conteÃºdo que vocÃª deve estruturar e preencher dentro do HTML em formato de Mapa Mental:

[COLE SUAS ANOTAÃ‡Ã•ES OU ASSUNTO AQUI]`,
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
    
    /* Adaptando elementos internos nos nÃ³s do mapa mental */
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
    { value: 'classic', label: 'ClÃ¡ssico' },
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
  
  // Salva no localStorage para persistÃªncia
  localStorage.setItem('pdfTheme', themeId);
  
  // Atualiza a tag de estilo de template
  const templateStyleTag = document.getElementById('templateStyles');
  if (templateStyleTag) {
    templateStyleTag.innerText = config.css;
  }
  
  // Atualiza o textarea no modal de instruÃ§Ãµes
  const promptTextarea = document.getElementById('promptTextarea');
  if (promptTextarea) {
    promptTextarea.value = config.prompt;
  }
  
  // Atualiza o select do design se solicitado
  if (updateSelect) {
    const select = document.getElementById('themeSelect');
    if (select) select.value = themeId;
  }
  
  // Atualiza a visualizaÃ§Ã£o ao vivo
  updatePreview();
}

const state = {
  activeTab: 'login',
  token: localStorage.getItem('accessToken') || null,
  activePdfId: null
};

// 2. INICIALIZAÃ‡ÃƒO DA PÃGINA
document.addEventListener('DOMContentLoaded', () => {
  // Alerta caso abra o arquivo diretamente pelo navegador (file://)
  if (window.location.protocol === 'file:') {
    alert('ATENÃ‡ÃƒO: VocÃª abriu o arquivo HTML diretamente como um arquivo local (file://). Para que as requisiÃ§Ãµes de cadastro, login e histÃ³rico funcionem, vocÃª DEVE acessar o site digitando o endereÃ§o http://localhost:3000 no seu navegador!');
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

  // Cria os Ã­cones do Lucide
  lucide.createIcons();

  // Monitora alteraÃ§Ãµes na senha para indicar forÃ§a
  const registerPasswordInput = document.getElementById('registerPassword');
  if (registerPasswordInput) {
    registerPasswordInput.addEventListener('input', checkPasswordStrength);
  }

  // Inicializa o formato do documento (salvo ou pdf por padrÃ£o)
  const savedFormat = localStorage.getItem('documentFormat') || 'pdf';
  const formatSelect = document.getElementById('formatSelect');
  if (formatSelect) {
    formatSelect.value = savedFormat;
  }
  changeDocumentFormat(savedFormat, false);

  // Inicializa o tema do PDF (salvo ou clÃ¡ssico por padrÃ£o)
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
    text.innerText = 'SeguranÃ§a da senha';
    text.style.color = '#9ca3af';
  } else if (score <= 1) {
    fill.style.width = '25%';
    fill.style.background = '#ef4444';
    text.innerText = 'Senha fraca (letras + nÃºmeros)';
    text.style.color = '#f87171';
  } else if (score === 2) {
    fill.style.width = '50%';
    fill.style.background = '#f59e0b';
    text.innerText = 'Senha mÃ©dia (adicione sÃ­mbolos)';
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

// 4. CHAMADAS DE AUTENTICAÃ‡ÃƒO DA API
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
      throw new Error(data.error || 'Erro de autenticaÃ§Ã£o.');
    }

    localStorage.setItem('accessToken', data.accessToken);
    state.token = data.accessToken;

    showToast('Login realizado com sucesso!', 'success');
    
    // Limpa os campos
    if (emailInput) emailInput.value = '';
    if (passwordInput) passwordInput.value = '';
    
    // Libera a tela principal da FÃ¡brica de PDFs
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
    showToast('Por favor, informe um e-mail vÃ¡lido.', 'error');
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
      throw new Error(data.error || 'Erro ao solicitar cÃ³digo de recuperaÃ§Ã£o.');
    }

    showToast('CÃ³digo de verificaÃ§Ã£o enviado! Verifique seu e-mail.', 'success');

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
    showToast('A confirmaÃ§Ã£o da senha nÃ£o coincide com a nova senha.', 'error');
    return;
  }

  if (newPassword.length < 8) {
    showToast('A senha deve conter no mÃ­nimo 8 caracteres.', 'error');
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

    showToast('Senha redefinida com sucesso! VocÃª jÃ¡ pode entrar.', 'success');

    // Reseta formulÃ¡rios e redireciona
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
    // ComunicaÃ§Ã£o stateless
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
    showToast('SessÃ£o encerrada com sucesso.', 'info');
  }
}

// Verifica token no carregamento da pÃ¡gina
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
        showToast('SessÃ£o restaurada automaticamente!', 'success');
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

// 5. INICIALIZAÃ‡ÃƒO DA FÃBRICA DE PDFs (TELA PROTEGIDA)
function initializePDFMaker() {
  document.getElementById('authOverlay').classList.add('hidden');
  document.getElementById('appContainer').classList.remove('hidden');
  
  // Renderiza Ã­cones da tela principal
  lucide.createIcons();
  
  // Carrega o exemplo padrÃ£o no editor do PDF Maker
  loadSampleToEditor();
  
  // Carrega o histÃ³rico de PDFs salvos no banco
  loadHistory();
}


// ==========================================
// 6. FUNÃ‡Ã•ES DA FÃBRICA DE PDFs (MIGRADAS)
// ==========================================
function formatMindMapHTML(htmlContent) {
  if (!htmlContent || htmlContent.trim() === '') return htmlContent;
  if (htmlContent.includes('mindmap-container')) {
    return htmlContent;
  }
  
  // Remove tags de estilo para evitar conflitos na extraÃ§Ã£o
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
      h1Text = 'TÃ“PICO CENTRAL';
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
  
  // Limita a 4 ramos por pÃ¡gina para caber perfeitamente no A4 paisagem
  const maxBranchesPerPage = 4;
  const pagesHTML = [];
  const colors = ['node-pink', 'node-green', 'node-purple', 'node-orange', 'node-blue', 'node-yellow'];
  
  for (let i = 0; i < branches.length; i += maxBranchesPerPage) {
    const pageBranches = branches.slice(i, i + maxBranchesPerPage);
    
    // Distribui os ramos da pÃ¡gina (metade esquerda, metade direita)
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
          <div class="center-icon">ðŸ’¡</div>
          <h1>${h1Text}</h1>
        </div>
        <div class="mindmap-column column-right">
          ${rightHTML}
        </div>
      </div>
    `;
    pagesHTML.push(pageHTML);
  }
  
  // Une as pÃ¡ginas com uma quebra de pÃ¡gina A4
  return pagesHTML.join('\n<div class="pagebreak"></div>\n');
}

function getFinalHTML() {
  let inputCode = document.getElementById('htmlInput').value;
  const themeSelect = document.getElementById('themeSelect');
  const selectedTheme = themeSelect ? themeSelect.value : 'classic';
  
  if (selectedTheme === 'mindmap') {
    inputCode = formatMindMapHTML(inputCode);
  }
  
  const cssStyles = document.getElementById('templateStyles').innerText;
  
  // Substitui qualquer tag <style> existente no cÃ³digo pelo CSS do tema selecionado
  const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  if (styleRegex.test(inputCode)) {
    inputCode = inputCode.replace(styleRegex, `<style>${cssStyles}</style>`);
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
      <h2>ðŸ§  IntroduÃ§Ã£o</h2>
      <p>O objetivo do mapa mental Ã© organizar informaÃ§Ãµes complexas de forma visual.</p>
    </div>
    <div class="mindmap-node node-green">
      <h2>âš¡ BenefÃ­cios</h2>
      <p>Melhora a memorizaÃ§Ã£o, facilita revisÃµes e estimula o pensamento criativo.</p>
    </div>
  </div>

  <!-- Centro (NÃ³ Central) -->
  <div class="mindmap-center">
    <div class="center-icon">ðŸ’¡</div>
    <h1>MAPA MENTAL</h1>
  </div>

  <!-- Coluna da Direita (Ramos 3 e 4) -->
  <div class="mindmap-column column-right">
    <div class="mindmap-node node-orange">
      <h2>ðŸ› ï¸ Como Fazer</h2>
      <p>Comece com um nÃ³ central, puxe ramificaÃ§Ãµes e use cores e palavras-chave.</p>
    </div>
    <div class="mindmap-node node-blue">
      <h2>ðŸš€ AplicaÃ§Ãµes</h2>
      <p>Excelente para fichas de estudo, planejamento de projetos e brainstormings.</p>
    </div>
  </div>
</div>`;
  } else {
    sample = `<h1>Minhas Fichas de Estudo DinÃ¢micas</h1>
<p>Este Ã© um exemplo de assunto inserido diretamente na fÃ¡brica de PDFs. VocÃª pode editar o cÃ³digo aqui na esquerda e a visualizaÃ§Ã£o na direita se atualizarÃ¡ automaticamente.</p>

<h2>1 Â· Conceito de API</h2>
<p>Uma <strong>API (Application Programming Interface)</strong> permite que dois softwares conversem entre si de forma estruturada.</p>

<div class="info">
  <span class="tag">Dica</span> Use o botÃ£o "Baixar PDF Direto" no topo direito para salvar o PDF diretamente de forma automÃ¡tica.
</div>

<h2>2 Â· Tabela de Comandos</h2>
<table class="lines">
  <thead>
    <tr><th>MÃ©todo</th><th>Rota</th><th>DescriÃ§Ã£o</th></tr>
  </thead>
  <tbody>
    <tr><td class="code-cell">GET</td><td>/status</td><td>Verifica o estado da API</td></tr>
    <tr><td class="code-cell">POST</td><td>/login</td><td>Realiza autenticaÃ§Ã£o de usuÃ¡rio</td></tr>
  </tbody>
</table>

<div class="pagebreak"></div>

<h2>3 Â· Bloco de CÃ³digo</h2>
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

// MÃ©todo A: Imprimir/Salvar via Impressora (Cria PDF vetorial de alta qualidade)
function generateDirectPDF() {
  const inputCode = document.getElementById('htmlInput').value;
  if (!inputCode.trim()) {
    showToast("Por favor, insira algum cÃ³digo HTML no editor primeiro!", "error");
    return;
  }
  
  // Extrai tÃ­tulo do h1 para salvar no histÃ³rico
  const parser = new DOMParser();
  const doc = parser.parseFromString(inputCode, 'text/html');
  const h1 = doc.querySelector('h1');
  let title = 'Ficha de Estudos';
  if (h1 && h1.innerText) {
    title = h1.innerText.trim();
  }
  
  // Salva no histÃ³rico de forma assÃ­ncrona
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

// MÃ©todo B: Download Direto via html2pdf.js
function downloadPDFDirectly() {
  const inputCode = document.getElementById('htmlInput').value;
  if (!inputCode.trim()) {
    showToast("Por favor, insira algum cÃ³digo HTML no editor primeiro!", "error");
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
  btn.innerHTML = "â³ Gerando...";
  btn.disabled = true;

  // Salva no histÃ³rico de forma assÃ­ncrona
  savePdfToHistory(title, inputCode);

  html2pdf().set(opt).from(finalHTMLForDownload).save()
    .then(() => {
      btn.innerHTML = originalText;
      btn.disabled = false;
      showToast('PDF baixado com sucesso!', 'success');
    })
    .catch(err => {
      console.error(err);
      showToast('Erro ao baixar diretamente. Use o botÃ£o "Salvar via ImpressÃ£o".', 'error');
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

// 7. TOAST FEEDBACKS & SANITIZAÃ‡ÃƒO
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
// 8. FUNÃ‡Ã•ES DE HISTÃ“RICO DE PDFs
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
    console.error('Erro ao salvar no histÃ³rico:', err);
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
      throw new Error('Falha ao carregar histÃ³rico.');
    }

    const pdfs = await response.json();
    historyList.innerHTML = '';

    if (pdfs.length === 0) {
      historyList.innerHTML = '<p class="history-empty">Nenhum PDF no histÃ³rico.</p>';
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
    historyList.innerHTML = '<p class="history-empty" style="color: #ff6b6b;">Erro ao carregar histÃ³rico.</p>';
  }
}

async function loadPdfFromHistory(id) {
  if (!state.token) return;
  showToast('Carregando PDF do histÃ³rico...', 'info');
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
  if (!confirm('Deseja realmente excluir esta ficha de estudos do histÃ³rico?')) return;
  try {
    const response = await fetch(`/pdfs/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${state.token}`
      }
    });
    if (response.ok) {
      showToast('Ficha de estudos excluÃ­da do histÃ³rico!', 'success');
      loadHistory();
    } else {
      throw new Error();
    }
  } catch (err) {
    showToast('Erro ao excluir ficha de estudos.', 'error');
  }
}

