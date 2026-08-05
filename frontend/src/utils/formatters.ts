export const formatMindMapHTML = (htmlContent: string) => {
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

  const branches: any[] = [];
  let currentBranch: any = null;

  const elements = Array.from(doc.body ? doc.body.children : doc.children);

  elements.forEach((node: any) => {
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
  const pagesHTML: string[] = [];
  const colors = ['node-pink', 'node-green', 'node-purple', 'node-orange', 'node-blue', 'node-yellow'];

  for (let i = 0; i < branches.length; i += maxBranchesPerPage) {
    const pageBranches = branches.slice(i, i + maxBranchesPerPage);

    const half = Math.ceil(pageBranches.length / 2);
    const leftBranches = pageBranches.slice(0, half);
    const rightBranches = pageBranches.slice(half);

    const renderBranch = (branch: any, index: number) => {
      const colorClass = colors[(i + index) % colors.length];
      return `
        <div class="mindmap-node ${colorClass}">
          <div class="mindmap-handles" contenteditable="false">
            <button class="mm-ligar">🔗 Ligar</button>
            <button class="mm-mover">✋ Mover</button>
          </div>
          <h2>${branch.title}</h2>
          ${branch.content.join('\n')}
        </div>
      `;
    };

    const leftHTML = leftBranches.map((b: any, idx: number) => renderBranch(b, idx)).join('\n');
    const rightHTML = rightBranches.map((b: any, idx: number) => renderBranch(b, idx + half)).join('\n');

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

  return pagesHTML.join('\n<div class="pagebreak"></div>\n');
};

export const getCleanHtmlContent = (htmlContent: string) => {
  return htmlContent.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, '');
};

export const getBaseIframeHtml = (themeConfig: any) => {
  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <style>
          html {
            background-color: #f1f5f9;
            padding: 20px;
            box-sizing: border-box;
            min-height: 100%;
          }
          body {
            max-width: 794px;
            margin: 0 auto;
            background-color: #ffffff;
            min-height: 1123px;
            padding: 40px;
            box-sizing: border-box;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
            border-radius: 4px;
            position: relative;
          }
          .mindmap-container {
            max-width: none !important;
            margin: 0 !important;
            padding: 20px !important;
            min-height: 700px !important;
          }
          ${themeConfig.css}
        </style>
      </head>
      <body>
        <div id="editor-content"></div>
      </body>
    </html>
  `;
};
