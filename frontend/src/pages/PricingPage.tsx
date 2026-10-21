import React, { useState } from 'react';
import { CheckCircle2, Star, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { fetchWithAuth } from '../services/api';
import { Link } from 'react-router-dom';

export default function PricingPage() {
  const { userProfile, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<number>(3); // Default 3 meses

  const handleSubscribe = async () => {
    if (!isAuthenticated) {
      alert("Você precisa estar logado para assinar.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetchWithAuth('/api/payment/subscribe', { 
        method: 'POST',
        body: JSON.stringify({ months: selectedPlan })
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url; 
      } else {
        alert(data.error || 'Erro ao gerar o link de pagamento.');
      }
    } catch (e) {
      alert('Ocorreu um erro.');
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    { months: 1, price: "9,90", name: "Mensal", tag: "" },
    { months: 3, price: "25,90", name: "Trimestral", tag: "NOVO" },
    { months: 6, price: "49,90", name: "Semestral", tag: "DESCONTO" },
    { months: 12, price: "89,90", name: "Anual", tag: "RECOMENDADO" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Plano Grátis */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Plano Básico</h2>
          <p className="text-slate-500 mb-6">Para estudantes que usam ocasionalmente.</p>
          <div className="text-4xl font-extrabold text-slate-900 mb-6">
            Grátis
          </div>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex gap-3 text-slate-600">
              <CheckCircle2 className="text-sky-500 w-5 h-5 shrink-0" />
              Criação e edição de PDFs
            </li>
            <li className="flex gap-3 text-slate-600">
              <CheckCircle2 className="text-sky-500 w-5 h-5 shrink-0" />
              30 usos de IA por dia
            </li>
            <li className="flex gap-3 text-slate-600">
              <CheckCircle2 className="text-sky-500 w-5 h-5 shrink-0" />
              Marca d'água nos PDFs gerados
            </li>
          </ul>
          {userProfile && !userProfile.isPremium ? (
            <button disabled className="w-full py-3 rounded-lg font-bold bg-slate-100 text-slate-400 cursor-not-allowed">
              Seu plano atual
            </button>
          ) : (
            <Link to="/" className="w-full py-3 rounded-lg font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition text-center block">
              Começar Grátis
            </Link>
          )}
        </div>

        {/* Planos Premium Pagamento Único */}
        <div className="bg-slate-900 rounded-2xl shadow-xl border border-slate-800 p-8 flex flex-col relative overflow-hidden">
          <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Star className="text-yellow-400 w-6 h-6 fill-yellow-400" />
            Pacotes Premium
          </h2>
          <p className="text-slate-400 mb-6">Pague 1 única vez via PIX ou parcele no cartão.</p>
          
          <div className="space-y-3 mb-6">
            {plans.map(p => (
              <label 
                key={p.months} 
                className={`relative flex items-center justify-between p-4 rounded-xl cursor-pointer border-2 transition-all ${selectedPlan === p.months ? 'border-sky-500 bg-slate-800' : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPlan === p.months ? 'border-sky-500' : 'border-slate-500'}`}>
                    {selectedPlan === p.months && <div className="w-2.5 h-2.5 bg-sky-500 rounded-full" />}
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg">{p.name}</div>
                    <div className="text-sky-400 text-sm">
                      {p.months > 1 ? "Parcelamento disponível" : "PIX / Cartão"}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-white">R$ {p.price}</div>
                </div>
                
                {/* Check box hidden pra usar como radio */}
                <input 
                  type="radio" 
                  name="plan" 
                  className="hidden" 
                  checked={selectedPlan === p.months}
                  onChange={() => setSelectedPlan(p.months)}
                />

                {p.tag && (
                  <div className={`absolute -top-2.5 right-4 text-[10px] font-bold px-2 py-0.5 rounded-full text-slate-900 ${selectedPlan === p.months ? 'bg-sky-400' : 'bg-slate-400'}`}>
                    {p.tag}
                  </div>
                )}
              </label>
            ))}
          </div>

          <p className="text-sm text-sky-400 mb-6 font-medium flex items-center gap-1">
            <Sparkles className="w-4 h-4" /> Libere todo o poder da IA, Sem Marcas D'água.
          </p>
          
          <button 
            onClick={handleSubscribe}
            disabled={loading || userProfile?.isPremium}
            className={`w-full mt-auto py-3 rounded-lg font-bold transition flex justify-center items-center gap-2 ${
              userProfile?.isPremium 
                ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                : "bg-sky-500 hover:bg-sky-400 text-slate-900 active:bg-sky-600 shadow-lg shadow-sky-500/20 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            }`}
          >
            {userProfile?.isPremium 
              ? (userProfile.subscriptionExpiresAt 
                  ? `Plano ativo até ${new Date(userProfile.subscriptionExpiresAt).toLocaleDateString('pt-BR')}` 
                  : "Você já é Premium")
              : loading
              ? "Gerando pagamento..."
              : <>Assinar Agora <ArrowRight className="w-5 h-5" /></>
            }
          </button>
        </div>
      </div>
      
      <Link to="/" className="fixed top-6 left-6 text-slate-500 hover:text-slate-900 flex gap-2 items-center font-semibold">
        &larr; Voltar ao Editor
      </Link>
    </div>
  );
}
