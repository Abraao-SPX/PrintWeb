/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { motion } from "motion/react";
import {
  Heading1,
  Pilcrow,
  Lightbulb,
  AlertTriangle,
  Table2,
  Quote,
  LayoutTemplate,
  CheckSquare,
  ImagePlus,
  AlignLeft,
  Scissors,
  GitBranch,
  ListTree,
  Bold,
  Italic,
  Heading2,
  Heading3
} from "lucide-react";

interface ComponentSnippetsTabProps {
  selectedFormat: "pdf" | "mindmap";
  insertSnippet: (html: string) => void;
  triggerImageUpload?: (alignment?: "default" | "left") => void;
  execIframeCommand?: (command: string, value?: string) => void;
}

export const ComponentSnippetsTab: React.FC<ComponentSnippetsTabProps> = ({
  selectedFormat,
  insertSnippet,
  triggerImageUpload,
  execIframeCommand,
}) => {
  const pdfBlocks = [
    {
      label: "Título H1",
      desc: "Cabeçalho principal",
      icon: Heading1,
      html: '<h1 style="font-size: 24px; font-weight: bold; margin-bottom: 10px;">Título Principal</h1>',
    },
    {
      label: "Parágrafo",
      desc: "Bloco de texto",
      icon: Pilcrow,
      html: '<p style="font-size: 14px; line-height: 1.5; margin-bottom: 10px;">Escreva seu texto aqui...</p>',
    },
    {
      label: "Caixa de Dica",
      desc: "Ponto-chave",
      icon: Lightbulb,
      html: '<div class="info"><span class="tag">Dica</span>Escreva sua dica aqui...</div>',
    },
    {
      label: "Atenção",
      desc: "Alerta de revisão",
      icon: AlertTriangle,
      html: '<div class="warn"><span class="tag">Atenção</span>Escreva seu aviso aqui...</div>',
    },
    {
      label: "Tabela",
      desc: "Grade comparativa",
      icon: Table2,
      html: '<table class="lines" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;"><thead><tr><th>Coluna 1</th><th>Coluna 2</th></tr></thead><tbody><tr><td>Dado 1</td><td>Dado 2</td></tr></tbody></table>',
    },
    {
      label: "Citação",
      desc: "Lei ou frase",
      icon: Quote,
      html: '<blockquote style="border-left: 4px solid #C2592B; padding-left: 16px; margin: 16px 0; font-style: italic; color: #57534E;">"Escreva uma citação ou texto importante aqui..."</blockquote>',
    },
    {
      label: "Cartão Resumo",
      desc: "Síntese em caixa",
      icon: LayoutTemplate,
      html: '<div class="card"><h3>Título do Cartão</h3><p>Conteúdo do cartão...</p></div>',
    },
    {
      label: "Checklist",
      desc: "Lista de tarefas",
      icon: CheckSquare,
      html: '<ul style="list-style-type: none; padding-left: 0;"><li style="margin-bottom: 8px;"><input type="checkbox" style="margin-right: 8px;"> Tarefa 1</li><li style="margin-bottom: 8px;"><input type="checkbox" style="margin-right: 8px;"> Tarefa 2</li></ul>',
    },
    {
      label: "Quebra A4",
      desc: "Nova página",
      icon: Scissors,
      html: '<div class="pagebreak" data-pagebreak="true"></div><p></p>',
    },
  ];

  const mindmapBlocks = [
    {
      label: "Tópico Simples",
      desc: "Ramo padrão",
      icon: GitBranch,
      html: '<div class="mindmap-node node-blue"><div class="mindmap-handles" contenteditable="false"><button class="mm-ligar">🔗 Ligar</button><button class="mm-mover">✋ Mover</button></div><h2>Novo Tópico Simples</h2><p>Escreva um resumo rápido aqui sobre esse ramo.</p></div>',
    },
    {
      label: "Tópico em Lista",
      desc: "Pontos-chave",
      icon: ListTree,
      html: '<div class="mindmap-node node-green"><div class="mindmap-handles" contenteditable="false"><button class="mm-ligar">🔗 Ligar</button><button class="mm-mover">✋ Mover</button></div><h2>Tópico em Lista</h2><ul><li>Primeiro detalhe chave</li><li>Segundo detalhe chave</li><li>Terceiro ponto</li></ul></div>',
    },
    {
      label: "Tópico Alerta",
      desc: "Fórmula ou aviso",
      icon: AlertTriangle,
      html: '<div class="mindmap-node node-orange"><div class="mindmap-handles" contenteditable="false"><button class="mm-ligar">🔗 Ligar</button><button class="mm-mover">✋ Mover</button></div><h2>⚠️ Atenção Importante</h2><p>Destaque visual forte para avisos ou fórmulas que não podem ser esquecidas.</p></div>',
    },
  ];

  return (
    <motion.div
      key="components-tab"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.15 }}
      className="h-full flex flex-col p-4 overflow-y-auto space-y-4"
    >
      <p className="text-xs text-[var(--pw-ink-muted)] leading-relaxed">
        Clique em um bloco para inserir na folha e edite o texto diretamente no preview.
      </p>

      {/* Grade de Blocos em 2 colunas */}
      <div className="grid grid-cols-2 gap-2.5">
        {(selectedFormat === "pdf" ? pdfBlocks : mindmapBlocks).map((blk, i) => {
          const Icon = blk.icon;
          return (
            <button
              key={i}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insertSnippet(blk.html)}
              className="p-3 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border)] hover:border-[var(--pw-accent)] rounded-xl flex flex-col items-start gap-2 text-left transition-all cursor-pointer group"
            >
              <div className="w-7 h-7 rounded-lg bg-[var(--pw-paper)] border border-[var(--pw-border)] flex items-center justify-center text-[var(--pw-accent)] group-hover:scale-105 transition-transform">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 w-full">
                <p className="text-xs font-semibold text-[var(--pw-ink)] truncate">{blk.label}</p>
                <p className="text-[10px] text-[var(--pw-ink-subtle)] truncate">{blk.desc}</p>
              </div>
            </button>
          );
        })}

        {triggerImageUpload && (
          <>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => triggerImageUpload()}
              className="p-3 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border)] hover:border-[var(--pw-accent)] rounded-xl flex flex-col items-start gap-2 text-left transition-all cursor-pointer group"
            >
              <div className="w-7 h-7 rounded-lg bg-[var(--pw-paper)] border border-[var(--pw-border)] flex items-center justify-center text-[var(--pw-accent)]">
                <ImagePlus className="w-4 h-4" />
              </div>
              <div className="min-w-0 w-full">
                <p className="text-xs font-semibold text-[var(--pw-ink)] truncate">Inserir Imagem</p>
                <p className="text-[10px] text-[var(--pw-ink-subtle)] truncate">Foto ou URL</p>
              </div>
            </button>

            {selectedFormat === "pdf" && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => triggerImageUpload("left")}
                className="p-3 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border)] hover:border-[var(--pw-accent)] rounded-xl flex flex-col items-start gap-2 text-left transition-all cursor-pointer group"
              >
                <div className="w-7 h-7 rounded-lg bg-[var(--pw-paper)] border border-[var(--pw-border)] flex items-center justify-center text-[var(--pw-accent)]">
                  <AlignLeft className="w-4 h-4" />
                </div>
                <div className="min-w-0 w-full">
                  <p className="text-xs font-semibold text-[var(--pw-ink)] truncate">Imagem à Esq.</p>
                  <p className="text-[10px] text-[var(--pw-ink-subtle)] truncate">Texto ao lado</p>
                </div>
              </button>
            )}
          </>
        )}
      </div>

      {/* Formatação Rápida */}
      {execIframeCommand && (
        <div className="pt-3 border-t border-[var(--pw-border)] space-y-2">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--pw-ink-subtle)]">
            Formatação Rápida (na seleção)
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execIframeCommand("bold")}
              className="px-2.5 py-1.5 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border)] rounded-lg text-xs font-bold text-[var(--pw-ink)] flex items-center gap-1 cursor-pointer"
              title="Negrito"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execIframeCommand("italic")}
              className="px-2.5 py-1.5 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border)] rounded-lg text-xs font-semibold text-[var(--pw-ink)] flex items-center gap-1 cursor-pointer"
              title="Itálico"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execIframeCommand("formatBlock", "<h2>")}
              className="px-2.5 py-1.5 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border)] rounded-lg text-xs font-semibold text-[var(--pw-ink)] flex items-center gap-1 cursor-pointer"
              title="Subtítulo H2"
            >
              <Heading2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execIframeCommand("formatBlock", "<h3>")}
              className="px-2.5 py-1.5 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border)] rounded-lg text-xs font-semibold text-[var(--pw-ink)] flex items-center gap-1 cursor-pointer"
              title="Subtítulo H3"
            >
              <Heading3 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ComponentSnippetsTab;
