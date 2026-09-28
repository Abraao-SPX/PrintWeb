import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { X, ShieldCheck } from 'lucide-react';

interface TermsOfServiceProps {
  onClose: () => void;
}

export default function TermsOfService({ onClose }: TermsOfServiceProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[10000] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-100 rounded-lg text-sky-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Termos de Serviço e Privacidade</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-sm text-slate-600 font-medium">
          <section className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">1. Aceitação dos Termos</h3>
            <p>
              Ao criar uma conta e utilizar o PrintWeb, você concorda com estes Termos de Serviço e com a nossa Política de Privacidade. O nosso compromisso é proteger seus dados de acordo com a Lei Geral de Proteção de Dados Pessoais (LGPD - Lei nº 13.709/2018).
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">2. Coleta e Uso de Dados</h3>
            <p>
              Coletamos apenas as informações estritamente necessárias para o funcionamento do serviço:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>E-mail e Nome de Usuário:</strong> Utilizados exclusivamente para criação da sua conta, recuperação de senha e comunicação essencial.</li>
              <li><strong>Senhas:</strong> São armazenadas utilizando criptografia forte (Bcrypt) e nunca são salvas em texto plano. Nós não temos acesso à sua senha.</li>
              <li><strong>Logs de Acesso:</strong> Armazenamos seu Endereço de IP e data/hora de acesso por 6 meses, em estrito cumprimento de obrigação legal do Marco Civil da Internet (Art. 15).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">3. Uso de Cookies</h3>
            <p>
              Utilizamos apenas cookies essenciais para manter a sua sessão segura (Tokens JWT) e lembrar de suas preferências de interface (como o modo escuro). Não utilizamos cookies de rastreamento para terceiros ou anúncios.
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">4. Seus Direitos (LGPD)</h3>
            <p>
              Em conformidade com a LGPD, você possui controle total sobre os seus dados. Você tem o direito de:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Acessar seus dados através do seu painel de Perfil.</li>
              <li>Corrigir ou atualizar suas informações.</li>
              <li><strong>Direito ao Esquecimento:</strong> Excluir sua conta e seus dados permanentemente. Você pode fazer isso a qualquer momento no seu Perfil clicando em "Excluir Conta".</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">5. Exclusão de Conta</h3>
            <p>
              Ao solicitar a exclusão da sua conta, seus dados são imediatamente desativados (Soft Delete). Por questões de segurança e integridade de registros, a anonimização e exclusão irreversível dos seus dados ocorrem automaticamente em um prazo de até 7 dias após a solicitação.
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">6. Contato e Encarregado (DPO)</h3>
            <p>
              Para qualquer dúvida sobre privacidade, ou para exercer seus direitos como titular de dados, entre em contato através do e-mail oficial: <strong>privacidade@printweb.me</strong>.
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">7. Alterações nos Termos</h3>
            <p>
              Podemos atualizar estes termos periodicamente para refletir mudanças legais ou de nossos serviços. O uso contínuo da plataforma após tais alterações constitui sua aceitação.
            </p>
          </section>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-all shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#cbd5e1] cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </motion.div>
    </div>
  );
}
