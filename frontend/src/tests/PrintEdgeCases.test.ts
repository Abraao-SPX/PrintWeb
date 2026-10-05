import { describe, expect, it } from 'vitest';
import { buildPrintDocument, getPrintCss, preparePrintContent } from '../services/printLayout';
import { THEME_CONFIGS } from '../themes';

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');

describe('PrintEdgeCases - Suíte Abrangente de Casos de Borda e Estresse', () => {
  // =========================================================================
  // 1. SIMULAÇÃO DO CASO "CICLO DE KREBS" (DOCUMENTO LONGO, SEÇÕES, CARDS, TABELAS)
  // =========================================================================
  describe('Caso de Estresse: Simulação "Ciclo de Krebs"', () => {
    const krebsDocument = `
      <div id="page-guides-container">Guia do editor</div>
      <div id="floating-toolbar">Toolbar</div>
      <h1>Ciclo de Krebs (Ciclo do Ácido Cítrico) - Bioquímica Celular</h1>
      
      <p class="lead">O ciclo de Krebs é a via metabólica central da respiração celular aeróbica, ocorrendo na matriz mitocondrial de eucariontes.</p>
      
      <div class="card">
        <h3>Síntese Global</h3>
        <p>A cada volta do ciclo a partir de uma molécula de Acetil-CoA são gerados: 3 NADH, 1 FADH2, 1 GTP (ou ATP) e liberados 2 CO2.</p>
      </div>

      <!-- Quebra artificial induzida por IA/modelo que não deve existir no PDF nativo -->
      <div class="pagebreak"></div>

      <h2>1 · Formação do Citrato e Condensação</h2>
      <p>A enzima citrato sintase catalisa a condensação irreversível do oxaloacetato (4C) com o grupo acetil da acetil-CoA (2C), formando citrato (6C).</p>
      <div class="info">
        <span class="tag">Controle Alostérico</span>
        <p>A citrato sintase é inibida por altas concentrações de ATP, NADH, succinil-CoA e citrato.</p>
      </div>

      <h2>2 · Isomerização a Isocitrato</h2>
      <p>A aconitase catalisa a conversão reversível do citrato em isocitrato via cis-aconitato como intermediário ligado à enzima.</p>

      <h2>3 · Descarboxilações Oxidativas</h2>
      <p>A isocitrato desidrogenase e o complexo alfa-cetoglutarato desidrogenase realizam as duas oxidações com desprendimento de CO2 e redução de NAD+ a NADH.</p>
      <div class="warn">
        <span class="tag">Ponto Crítico</span>
        <p>A velocidade de descarboxilação determina o fluxo global de elétrons para a cadeia respiratória.</p>
      </div>

      <h2>4 · Tabela de Reações e Balanço Bioquímico</h2>
      <table class="lines">
        <thead>
          <tr>
            <th>Etapa</th>
            <th>Enzima Catalisadora</th>
            <th>Substrato</th>
            <th>Produto</th>
            <th>Subprodutos Energéticos</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>Citrato Sintase</td>
            <td>Acetil-CoA + Oxaloacetato</td>
            <td>Citrato + CoA-SH</td>
            <td>-</td>
          </tr>
          <tr>
            <td>2</td>
            <td>Aconitase</td>
            <td>Citrato</td>
            <td>Isocitrato</td>
            <td>-</td>
          </tr>
          <tr>
            <td>3</td>
            <td>Isocitrato Desidrogenase</td>
            <td>Isocitrato + NAD+</td>
            <td>alfa-Cetoglutarato + CO2</td>
            <td>NADH + H+</td>
          </tr>
          <tr>
            <td>4</td>
            <td>alfa-Cetoglutarato Desidrogenase</td>
            <td>alfa-Cetoglutarato + CoA-SH + NAD+</td>
            <td>Succinil-CoA + CO2</td>
            <td>NADH + H+</td>
          </tr>
          <tr>
            <td>5</td>
            <td>Succinil-CoA Sintetase</td>
            <td>Succinil-CoA + GDP + Pi</td>
            <td>Succinato + CoA-SH</td>
            <td>GTP</td>
          </tr>
          <tr>
            <td>6</td>
            <td>Succinato Desidrogenase</td>
            <td>Succinato + FAD</td>
            <td>Fumarato</td>
            <td>FADH2</td>
          </tr>
          <tr>
            <td>7</td>
            <td>Fumarase</td>
            <td>Fumarato + H2O</td>
            <td>L-Malato</td>
            <td>-</td>
          </tr>
          <tr>
            <td>8</td>
            <td>Malato Desidrogenase</td>
            <td>L-Malato + NAD+</td>
            <td>Oxaloacetato</td>
            <td>NADH + H+</td>
          </tr>
        </tbody>
      </table>

      <!-- Outra quebra artificial no meio do conteúdo -->
      <div class="pagebreak"></div>

      <h2>5 · Regulação Alostérica e Rendimento Final</h2>
      <p>A disponibilidade de oxigênio regula indiretamente o ciclo pelo acúmulo de NADH e ausência de aceptor final de elétrons.</p>
      
      <div class="crit">
        <span class="tag">Alerta Metabólico</span>
        <p>A carência de oxaloacetato impede a entrada de novos equivalentes de Acetil-CoA, desviando o excesso para cetogênese hepática.</p>
      </div>

      <div class="codewrap">
        <code>Equação Geral: Acetil-CoA + 3 NAD+ + FAD + GDP + Pi + 2 H2O -> 2 CO2 + 3 NADH + FADH2 + GTP + 2 H+ + CoA-SH</code>
      </div>
    `;

    it('higieniza o documento do Ciclo de Krebs descartando quebras artificiais e preservando 100% dos dados', () => {
      const sanitized = preparePrintContent(krebsDocument);
      const doc = parse(sanitized);

      // Nenhuma quebra artificial deve existir no documento preparado
      expect(doc.querySelectorAll('.pagebreak')).toHaveLength(0);

      // Elementos do editor devem ter sido eliminados
      expect(doc.querySelector('#page-guides-container')).toBeNull();
      expect(doc.querySelector('#floating-toolbar')).toBeNull();

      // Integridade dos títulos e seções
      const h2Elements = doc.querySelectorAll('h2');
      expect(h2Elements).toHaveLength(5);
      expect(h2Elements[0].textContent).toContain('1 · Formação do Citrato');
      expect(h2Elements[4].textContent).toContain('5 · Regulação Alostérica');

      // Tabela de reações completa
      const tableRows = doc.querySelectorAll('table.lines tbody tr');
      expect(tableRows).toHaveLength(8);

      // Caixas de destaque e callouts preservados
      expect(doc.querySelectorAll('.card')).toHaveLength(1);
      expect(doc.querySelectorAll('.info')).toHaveLength(1);
      expect(doc.querySelectorAll('.warn')).toHaveLength(1);
      expect(doc.querySelectorAll('.crit')).toHaveLength(1);
      expect(doc.querySelectorAll('.codewrap')).toHaveLength(1);

      // Texto de alta relevância bioquímica intacto
      expect(doc.body.textContent).toContain('Citrato Sintase');
      expect(doc.body.textContent).toContain('NADH + H+');
      expect(doc.body.textContent).toContain('cetogênese hepática');
    });

    it('injeta CSS com blindagem contra títulos órfãos e fatiamento no documento do Ciclo de Krebs', () => {
      const fullDocHtml = buildPrintDocument({
        title: 'Ciclo de Krebs - Bioquímica',
        css: THEME_CONFIGS.classic.css,
        html: krebsDocument,
      });

      const doc = parse(fullDocHtml);

      // Título escapado e presente no head
      expect(doc.title).toBe('Ciclo de Krebs - Bioquímica');

      // Regras de CSS Paged Media presentes no <style>
      const styleContent = doc.querySelector('style')?.textContent || '';

      // Títulos protegidos contra orfandade no rodapé
      expect(styleContent).toMatch(/h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6[^}]*break-after:\s*avoid\s*!important/);
      expect(styleContent).toMatch(/h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6[^}]*break-inside:\s*avoid\s*!important/);

      // Caixas e callouts protegidos contra fatiamento no meio
      expect(styleContent).toMatch(/\.info,\s*\.warn,\s*\.crit,\s*\.card[^}]*break-inside:\s*avoid\s*!important/);

      // Linhas da tabela bioquímica protegidas contra quebra interna
      expect(styleContent).toMatch(/tr[^}]*break-inside:\s*avoid\s*!important/);
      expect(styleContent).toContain('thead { display: table-header-group; }');
    });
  });

  // =========================================================================
  // 2. PARÁGRAFOS VAZIOS PARASITAS AO REDOR DE QUEBRAS E NAS EXTREMIDADES
  // =========================================================================
  describe('Caso de Borda: Parágrafos Vazios Parasitas (<p><br></p>, <p>&nbsp;</p>)', () => {
    it('elimina parágrafos vazios com <br>, &nbsp;, tabs e espaços em branco no início e fim', () => {
      const dirtyHtml = `
        <p><br></p>
        <p>&nbsp;</p>
        <p>   \n\t   </p>
        <p><br class="ProseMirror-trailingBreak"></p>
        <h2>Introdução Válida</h2>
        <p>Conteúdo real do primeiro parágrafo.</p>
        <p><br></p>
        <p>Conteúdo real do segundo parágrafo.</p>
        <p>&nbsp;&nbsp;&nbsp;</p>
        <p><br></p>
      `;

      const cleaned = preparePrintContent(dirtyHtml);
      const doc = parse(cleaned);

      expect(doc.body.firstElementChild?.tagName).toBe('H2');
      expect(doc.body.lastElementChild?.tagName).toBe('P');
      expect(doc.body.lastElementChild?.textContent).toBe('Conteúdo real do segundo parágrafo.');

      // Todos os parágrafos residuais devem ter conteúdo textual real
      const allP = doc.querySelectorAll('p');
      expect(allP).toHaveLength(2);
      allP.forEach(p => {
        expect(p.textContent?.trim().length).toBeGreaterThan(0);
      });
    });

    it('elimina parágrafos vazios agrupados em torno de quebras de página manuais sem criar páginas em branco', () => {
      const htmlWithSpuriousBreaks = `
        <p>Parágrafo Inicial</p>
        <p><br></p>
        <p>&nbsp;</p>
        <div class="pagebreak" data-pagebreak="true"></div>
        <p><br></p>
        <p>&nbsp;</p>
        <p>Parágrafo Seguinte na Nova Página</p>
      `;

      const cleaned = preparePrintContent(htmlWithSpuriousBreaks);
      const doc = parse(cleaned);

      expect(doc.querySelectorAll('.pagebreak')).toHaveLength(1);
      expect(doc.querySelectorAll('p')).toHaveLength(2);
      expect(doc.body.firstElementChild?.textContent).toBe('Parágrafo Inicial');
      expect(doc.body.lastElementChild?.textContent).toBe('Parágrafo Seguinte na Nova Página');
    });

    it('preserva parágrafos que contêm imagens, svgs ou inputs mesmo sem texto visível', () => {
      const mediaHtml = `
        <p><img src="diagram.svg" alt="Diagrama"></p>
        <p><svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="5"></circle></svg></p>
        <p><input type="checkbox" checked> Item Marcado</p>
      `;

      const cleaned = preparePrintContent(mediaHtml);
      const doc = parse(cleaned);

      expect(doc.querySelectorAll('p')).toHaveLength(3);
      expect(doc.querySelector('img')).not.toBeNull();
      expect(doc.querySelector('svg')).not.toBeNull();
      expect(doc.querySelector('input')).not.toBeNull();
    });

    it('elimina parágrafos com caracteres invisíveis Unicode (zero-width space, BOM)', () => {
      const invisibleHtml = `
        <p>\u200B\uFEFF</p>
        <p>\u00A0 \u200B</p>
        <h2>Seção Limpa</h2>
        <p>Conteúdo real.</p>
        <p>\uFEFF</p>
      `;

      const cleaned = preparePrintContent(invisibleHtml);
      const doc = parse(cleaned);

      expect(doc.querySelectorAll('p')).toHaveLength(1);
      expect(doc.body.firstElementChild?.tagName).toBe('H2');
      expect(doc.body.lastElementChild?.textContent).toBe('Conteúdo real.');
    });

    it('limpa quebras de página deliberadas se estiverem no início ou fim absoluto do documento', () => {
      const htmlWithEdgeBreaks = `
        <div class="pagebreak" data-pagebreak="true"></div>
        <p><br></p>
        <p>Conteúdo Único</p>
        <p><br></p>
        <div class="pagebreak" data-pagebreak="true"></div>
      `;

      const cleaned = preparePrintContent(htmlWithEdgeBreaks);
      const doc = parse(cleaned);

      // Quebras isoladas no início ou fim causariam páginas em branco; devem ser removidas
      expect(doc.querySelectorAll('.pagebreak')).toHaveLength(0);
      expect(doc.body.textContent?.trim()).toBe('Conteúdo Único');
    });

    it('colapsa quebras manuais consecutivas duplicadas sem conteúdo intermediário', () => {
      const duplicateBreaksHtml = '<p>Página 1</p><div class="pagebreak" data-pagebreak="true"></div><p><br></p><div class="pagebreak" data-pagebreak="true"></div><div class="pagebreak" data-pagebreak="true"></div><p>Página 2</p>';

      const cleaned = preparePrintContent(duplicateBreaksHtml);
      const doc = parse(cleaned);

      expect(doc.querySelectorAll('.pagebreak')).toHaveLength(1);
      expect(doc.body.textContent).toBe('Página 1Página 2');
    });
  });

  // =========================================================================
  // 3. QUEBRAS ARTIFICIAIS (IA) VS DELIBERADAS DO USUÁRIO
  // =========================================================================
  describe('Caso de Borda: Quebras Artificiais de IA vs Quebras Deliberadas do Usuário', () => {
    it('descarta estritamente quebras de página artificiais sem data-pagebreak="true" em modo retrato', () => {
      const aiGeneratedHtml = `
        <h2>Seção 1</h2>
        <p>Texto 1</p>
        <div class="pagebreak"></div>
        <h2>Seção 2</h2>
        <p>Texto 2</p>
        <div class="pagebreak" style="break-before: page;"></div>
        <h2>Seção 3</h2>
      `;

      const cleaned = preparePrintContent(aiGeneratedHtml, false);
      const doc = parse(cleaned);

      expect(doc.querySelectorAll('.pagebreak')).toHaveLength(0);
      expect(doc.querySelectorAll('h2')).toHaveLength(3);
    });

    it('preserva quebras deliberadas do usuário com data-pagebreak="true" e remove controles do editor', () => {
      const userBreaksHtml = `
        <p>Seção Anterior</p>
        <div class="pagebreak" data-pagebreak="true">
          <button class="pagebreak-del">Excluir</button>
          <span class="pagebreak-label">Quebra de página</span>
        </div>
        <p>Seção Posterior</p>
      `;

      const cleaned = preparePrintContent(userBreaksHtml, false);
      const doc = parse(cleaned);

      const breaks = doc.querySelectorAll('.pagebreak');
      expect(breaks).toHaveLength(1);
      expect(breaks[0].getAttribute('data-pagebreak')).toBe('true');
      expect(breaks[0].children).toHaveLength(0); // replaceChildren() limpou o interior
      expect(doc.querySelector('.pagebreak-del')).toBeNull();
      expect(doc.querySelector('.pagebreak-label')).toBeNull();
    });

    it('no modo paisagem (landscape), preserva quebras visuais entre gráficos e mapas mentais', () => {
      const landscapeHtml = `
        <div class="chart-container"><img src="mapa1.png" alt="Mapa 1"></div>
        <div class="pagebreak"></div>
        <div class="chart-container"><img src="mapa2.png" alt="Mapa 2"></div>
      `;

      const cleaned = preparePrintContent(landscapeHtml, true);
      const doc = parse(cleaned);

      expect(doc.querySelectorAll('.pagebreak')).toHaveLength(1);
      expect(doc.querySelectorAll('img')).toHaveLength(2);
    });
  });

  // =========================================================================
  // 4. BLOCOS EXTENSOS E TABELAS COM DEZENAS DE LINHAS
  // =========================================================================
  describe('Caso de Borda: Blocos Extensos e Tabelas com Dezenas de Linhas', () => {
    it('garante que tabelas de alta volumetria mantêm linhas íntegras e regras W3C de quebra', () => {
      const rowCount = 60;
      let rowsHtml = '';
      for (let i = 1; i <= rowCount; i++) {
        rowsHtml += `<tr><td>Registro #${i}</td><td>Descrição detalhada do elemento #${i}</td><td>Status Ativo</td></tr>`;
      }

      const largeTableHtml = `
        <h2>Relatório Extenso de Registros</h2>
        <table class="lines">
          <thead>
            <tr><th>ID</th><th>Descrição</th><th>Status</th></tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
          <tfoot>
            <tr><td colspan="3">Total de registros: ${rowCount}</td></tr>
          </tfoot>
        </table>
      `;

      const cleaned = preparePrintContent(largeTableHtml);
      const doc = parse(cleaned);

      expect(doc.querySelectorAll('tbody tr')).toHaveLength(rowCount);
      expect(doc.querySelector('tfoot')).not.toBeNull();

      // Validação das regras CSS geradas para a impressão de tabelas
      const printCss = getPrintCss();
      expect(printCss).toContain('table {');
      expect(printCss).toMatch(/table\s*{[^}]*table-layout:\s*fixed/);
      expect(printCss).toMatch(/thead\s*{\s*display:\s*table-header-group;\s*}/);
      expect(printCss).toMatch(/tfoot\s*{\s*display:\s*table-footer-group;\s*}/);
      expect(printCss).toMatch(/tr\s*{[^}]*break-inside:\s*avoid\s*!important/);
      expect(printCss).toMatch(/tr\s*{[^}]*page-break-inside:\s*avoid\s*!important/);
    });

    it('permite que blocos que excedem o tamanho de uma página A4 quebrem fluidamente sem overflow oculto', () => {
      const printCss = getPrintCss();

      // Blocos como .info, .card, etc., devem ter overflow: visible e max-height: none
      // permitindo que o CSS Paged Media fragmente naturalmente caso exceda 267mm
      expect(printCss).toContain('.info, .warn, .crit, .card, .what, blockquote, .codewrap');
      expect(printCss).toMatch(/\.info[^}]*overflow:\s*visible\s*!important/);
      expect(printCss).toMatch(/\.info[^}]*height:\s*auto\s*!important/);
      expect(printCss).toMatch(/\.info[^}]*max-height:\s*none\s*!important/);
    });
  });

  // =========================================================================
  // 5. TODOS OS TEMAS (CLASSIC, MINIMALIST, EXECUTIVE, NOTEBOOK, TIMELINE)
  // =========================================================================
  describe('Caso de Borda: Coerência de Todos os Temas (@media print e @page)', () => {
    const requiredThemes = ['classic', 'minimalist', 'executive', 'notebook', 'timeline'] as const;

    it('todos os temas requeridos existem e estão cadastrados em THEME_CONFIGS', () => {
      requiredThemes.forEach(theme => {
        expect(THEME_CONFIGS[theme]).toBeDefined();
        expect(typeof THEME_CONFIGS[theme].css).toBe('string');
        expect(typeof THEME_CONFIGS[theme].prompt).toBe('string');
      });
    });

    it('todos os temas definem @media print com body margin 0 e padding 0 para não colidir com @page', () => {
      requiredThemes.forEach(themeName => {
        const themeConfig = THEME_CONFIGS[themeName];
        expect(themeConfig.css).toContain('@media print');
        expect(themeConfig.css).toMatch(/body\s*{[^}]*margin:\s*0\s*!important/);
        expect(themeConfig.css).toMatch(/body\s*{[^}]*padding:\s*0\s*!important/);
      });
    });

    it('buildPrintDocument unifica @page com margens compactas 10mm 12mm 8mm 12mm e A4 portrait/landscape em todos os temas', () => {
      requiredThemes.forEach(themeName => {
        const themeConfig = THEME_CONFIGS[themeName];
        
        // Retrato
        const portraitHtml = buildPrintDocument({
          title: `Teste Tema ${themeName}`,
          css: themeConfig.css,
          html: '<h2>Título</h2><p>Conteúdo</p>',
          landscape: false,
        });
        const portraitDoc = parse(portraitHtml);
        const portraitStyles = portraitDoc.querySelector('style')?.textContent || '';
        expect(portraitStyles).toContain('@page { size: A4 portrait; margin: 10mm 12mm 8mm 12mm; }');

        // Paisagem
        const landscapeHtml = buildPrintDocument({
          title: `Teste Tema ${themeName} Paisagem`,
          css: themeConfig.css,
          html: '<h2>Título</h2><p>Conteúdo</p>',
          landscape: true,
        });
        const landscapeDoc = parse(landscapeHtml);
        const landscapeStyles = landscapeDoc.querySelector('style')?.textContent || '';
        expect(landscapeStyles).toContain('@page { size: A4 landscape; margin: 10mm 12mm 8mm 12mm; }');
      });
    });

    it('todos os prompts de temas proíbem quebras artificiais de IA para prevenir páginas vazias', () => {
      requiredThemes.forEach(themeName => {
        const prompt = THEME_CONFIGS[themeName].prompt;
        expect(prompt).not.toContain('<div class="pagebreak"></div> para');
        expect(prompt).toMatch(/NUNCA insira quebras de página artificiais|Não insira quebras|fluir naturalmente/i);
      });
    });

    it('garante que temas com particularidades visuais (notebook, timeline) estão limpos para impressão', () => {
      // Timeline: h1 não pode ficar com texto transparente no print
      const timelineCss = THEME_CONFIGS.timeline.css;
      expect(timelineCss).toContain('-webkit-text-fill-color: #0f172a !important');

      // Notebook: linhas decorativas do caderno (body::before, body::after) não aparecem na impressão
      const notebookCss = THEME_CONFIGS.notebook.css;
      expect(notebookCss).toContain('body::before, body::after');
      expect(notebookCss).toContain('display: none !important');
    });

    it('assegura que temas complementares (editorial, mindmap) também respeitam a impressão sem margens parasitas', () => {
      // editorial é alias de executive
      expect(THEME_CONFIGS.editorial).toBe(THEME_CONFIGS.executive);
      expect(THEME_CONFIGS.editorial.css).toMatch(/body\s*{[^}]*margin:\s*0\s*!important/);

      // mindmap possui @media print limpo para caber na folha A4
      const mindmapCss = THEME_CONFIGS.mindmap.css;
      expect(mindmapCss).toContain('@media print');
      expect(mindmapCss).toMatch(/body\s*{[^}]*margin:\s*0\s*!important/);
      expect(mindmapCss).toMatch(/body\s*{[^}]*padding:\s*0\s*!important/);
    });
  });
});
