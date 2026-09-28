import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { XCircle, ShieldCheck } from 'lucide-react';

interface PrivacyPolicyProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyPolicy({ isOpen, onClose }: PrivacyPolicyProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[10000] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-lg relative overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-sky-600" />
                <h2 className="text-xl font-bold text-slate-900">Política de Privacidade (LGPD)</h2>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto prose prose-slate max-w-none text-sm md:text-base text-slate-700 leading-relaxed">
              <p>Última atualização: {new Date().toLocaleDateString('pt-BR')}</p>
              
              <h3 className="text-lg font-bold text-slate-900 mt-6 mb-2">1. Introdução</h3>
              <p>
                A PrintWeb se compromete a proteger a sua privacidade. Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e compartilhamos seus dados pessoais em conformidade com a <strong>Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018)</strong> e o <strong>Marco Civil da Internet</strong>.
              </p>

              <h3 className="text-lg font-bold text-slate-900 mt-6 mb-2">2. Dados Coletados e Finalidade</h3>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Dados de Cadastro:</strong> Nome de usuário e E-mail. <em>Finalidade:</em> Criação da conta, autenticação, comunicação e fornecimento de funcionalidades de salvamento de PDF. (Base legal: Execução de contrato).</li>
                <li><strong>Registros de Acesso (Logs):</strong> Endereço IP, data e hora de acesso, páginas visitadas e tipo de navegador. <em>Finalidade:</em> Segurança da informação e cumprimento de obrigação legal do Marco Civil da Internet. (Base legal: Obrigação Legal).</li>
                <li><strong>Dados de Preferências (Cookies):</strong> Conforme selecionado por você em nosso Banner de Cookies. <em>Finalidade:</em> Analytics e Marketing (Base legal: Consentimento).</li>
              </ul>

              <h3 className="text-lg font-bold text-slate-900 mt-6 mb-2">3. Compartilhamento de Dados</h3>
              <p>
                A PrintWeb não vende seus dados pessoais. Podemos compartilhar dados restritos com provedores de infraestrutura e serviços (como hospedagem de banco de dados e servidores de email), os quais operam sob rigorosos contratos de confidencialidade e segurança (podendo incluir Transferência Internacional de Dados para servidores nos EUA/Europa em provedores como AWS/Cloudflare).
              </p>

              <h3 className="text-lg font-bold text-slate-900 mt-6 mb-2">4. Armazenamento e Segurança</h3>
              <p>
                Seus dados são protegidos com medidas técnicas de ponta. As senhas são criptografadas (hash bcrypt), e toda a comunicação ocorre via HTTPS/SSL. Armazenamos logs de acesso por no mínimo 6 meses, conforme exigido pela lei.
              </p>

              <h3 className="text-lg font-bold text-slate-900 mt-6 mb-2">5. Seus Direitos (Art. 18 da LGPD)</h3>
              <p>Você tem o direito, a qualquer momento e mediante requisição, de solicitar:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Confirmação da existência de tratamento.</li>
                <li>Acesso aos seus dados.</li>
                <li>Correção de dados incompletos, inexatos ou desatualizados.</li>
                <li>Anonimização, bloqueio ou eliminação de dados desnecessários ou excessivos.</li>
                <li>Revogação do consentimento (através do botão de Gerenciar Cookies no rodapé).</li>
              </ul>

              <h3 className="text-lg font-bold text-slate-900 mt-6 mb-2">6. Controlador e Contato do Encarregado (DPO)</h3>
              <p>
                <strong>Controlador:</strong> PrintWeb<br/>
                Para exercer seus direitos ou tirar dúvidas sobre esta política, entre em contato com nosso Encarregado de Proteção de Dados (DPO) através do email:<br/>
                <strong>privacidade@printweb.me</strong>
              </p>
            </div>
            
            <div className="p-6 border-t border-slate-100 flex justify-end bg-slate-50">
              <button 
                onClick={onClose}
                className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-lg hover:-translate-y-0.5 transition-all shadow-[2px_2px_0px_#475569] hover:shadow-[0px_0px_0px_#475569]"
              >
                Fechar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
