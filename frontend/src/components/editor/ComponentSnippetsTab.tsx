/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { motion } from "motion/react";

interface ComponentSnippetsTabProps {
  selectedFormat: "pdf" | "mindmap";
  insertSnippet: (html: string) => void;
  triggerImageUpload?: (alignment?: "default" | "left") => void;
}

export const ComponentSnippetsTab: React.FC<ComponentSnippetsTabProps> = ({
  selectedFormat,
  insertSnippet,
  triggerImageUpload,
}) => {
  return (
    <motion.div
      key="components-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="h-full flex flex-col p-4 sm:p-6 overflow-y-auto space-y-6"
    >
      <div className="max-w-2xl mx-auto w-full space-y-6">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 tracking-tighter">
            Blocos Interativos (Inserção Rápida)
          </h3>
          <p className="text-sm font-bold text-slate-600 mt-2 leading-relaxed">
            Clique em um bloco abaixo para inseri-lo no documento e edite diretamente na folha ao lado.
          </p>
        </div>

        {/* Upload de Imagem em Destaque */}
        {triggerImageUpload && (
          <div className="p-4 bg-sky-50 border-2 border-sky-300 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-400 flex items-center justify-center font-bold text-slate-900 text-xl border border-slate-200">
                🖼️
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Adicionar Sua Imagem</p>
                <p className="text-[11px] text-slate-600 font-medium">Escolha uma foto do seu computador/celular ou cole a URL.</p>
              </div>
            </div>
            <button
              onClick={() => triggerImageUpload()}
              className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-900 font-bold text-xs rounded-xl shadow-xs border border-slate-200 cursor-pointer transition-all"
            >
              Enviar Foto
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {selectedFormat === "pdf" ? (
            <>
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<h1 style="font-size: 24px; font-weight: bold; margin-bottom: 10px;">Título Principal</h1>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-sky-400 flex items-center justify-center font-bold text-slate-900 text-lg border border-slate-200 shadow-sm">
                  H1
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Título Principal</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Título de nível 1.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<p style="font-size: 14px; line-height: 1.5; margin-bottom: 10px;">Escreva seu texto aqui...</p>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-yellow-300 flex items-center justify-center font-bold text-slate-900 text-lg border border-slate-200 shadow-sm">
                  P
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Parágrafo</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Bloco de texto normal.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<div class="info"><span class="tag">Dica</span>Escreva sua dica aqui...</div>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-emerald-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  💡
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Caixa de Dica</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Info formatada.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<div class="warn"><span class="tag">Atenção</span>Escreva seu aviso aqui...</div>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-rose-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  ⚠️
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Alerta / Warning</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Chamar atenção.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<table class="lines" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;"><thead><tr><th>Coluna 1</th><th>Coluna 2</th></tr></thead><tbody><tr><td>Dado 1</td><td>Dado 2</td></tr></tbody></table>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-blue-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  📊
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Tabela de Dados</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Grade estruturada.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<blockquote style="border-left: 4px solid #38bdf8; padding-left: 16px; margin: 16px 0; font-style: italic; color: #475569;">"Escreva uma citação ou texto importante aqui..."</blockquote>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-purple-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  💬
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Citação (Quote)</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Bloco destacado.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px;"><h3 style="margin-top: 0; color: #0f172a; font-size: 16px;">Título do Cartão</h3><p style="margin-bottom: 0; color: #475569; font-size: 14px;">Conteúdo do cartão...</p></div>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-indigo-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  🗂️
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Cartão de Resumo</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Cartão simples.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<ul style="list-style-type: none; padding-left: 0;"><li style="margin-bottom: 8px;"><input type="checkbox" style="margin-right: 8px;"> Tarefa 1</li><li style="margin-bottom: 8px;"><input type="checkbox" style="margin-right: 8px;"> Tarefa 2</li></ul>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-teal-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  ✅
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Lista de Tarefas</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Checkboxes interativos.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (triggerImageUpload ? triggerImageUpload() : null)}
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-fuchsia-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  🖼️
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Enviar Imagem Redimensionável</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Escolha uma foto do seu dispositivo.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (triggerImageUpload ? triggerImageUpload("left") : null)}
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-sky-300 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  👈
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Enviar Imagem à Esquerda</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Escolha uma foto do seu dispositivo.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertSnippet('<div class="pagebreak" data-pagebreak="true"></div><p></p>')}
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-slate-300 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  📄
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Quebra de Página</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Força próxima folha.
                  </p>
                </div>
              </button>
            </>
          ) : (
            <>
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<div class="mindmap-node node-blue"><div class="mindmap-handles" contenteditable="false"><button class="mm-ligar">🔗 Ligar</button><button class="mm-mover">✋ Mover</button></div><h2>Novo Tópico Simples</h2><p>Escreva um resumo rápido aqui sobre esse ramo.</p></div>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-blue-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  🟦
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Caixa de Tópico</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Caixa clássica.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<div class="mindmap-node node-green"><div class="mindmap-handles" contenteditable="false"><button class="mm-ligar">🔗 Ligar</button><button class="mm-mover">✋ Mover</button></div><h2>Tópico em Lista</h2><ul><li>Primeiro detalhe chave</li><li>Segundo detalhe chave</li><li>Terceiro ponto</li></ul></div>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-emerald-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  🟩
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Tópico com Lista</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Caixa formatada para lista.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertSnippet(
                    '<div class="mindmap-node node-orange"><div class="mindmap-handles" contenteditable="false"><button class="mm-ligar">🔗 Ligar</button><button class="mm-mover">✋ Mover</button></div><h2>⚠️ Atenção Importante</h2><p>Destaque visual forte para avisos ou fórmulas que não podem ser esquecidas.</p></div>'
                  )
                }
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-orange-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  🟧
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Tópico de Alerta</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Caixa laranja chamativa.
                  </p>
                </div>
              </button>

              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (triggerImageUpload ? triggerImageUpload() : null)}
                className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
              >
                <div className="w-12 h-12 rounded-lg bg-fuchsia-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">
                  🖼️
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Nó de Imagem</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Adicione uma imagem ao mapa.
                  </p>
                </div>
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ComponentSnippetsTab;
