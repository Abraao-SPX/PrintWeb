import React, { useState } from "react";
import { CheckCircle2, Sparkles, ArrowRight, Printer, ArrowLeft, ShieldCheck } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { fetchWithAuth } from "../services/api";
import { Link } from "react-router-dom";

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
      const res = await fetchWithAuth("/api/payment/subscribe", {
        method: "POST",
        body: JSON.stringify({ months: selectedPlan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Erro ao gerar o link de pagamento.");
      }
    } catch {
      alert("Ocorreu um erro.");
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    { months: 1, price: "9,90", name: "Mensal", tag: "" },
    { months: 3, price: "25,90", name: "Trimestral", tag: "POPULAR" },
    { months: 6, price: "49,90", name: "Semestral", tag: "DESCONTO" },
    { months: 12, price: "89,90", name: "Anual", tag: "MELHOR VALOR" },
  ];

  const activePlan = plans.find((p) => p.months === selectedPlan) || plans[1];

  return (
    <div className="h-full bg-[var(--pw-surface)] text-[var(--pw-ink)] flex flex-col overflow-y-auto">
      {/* Navbar Editorial */}
      <header className="h-14 border-b border-[var(--pw-border)] bg-[var(--pw-surface)] px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 rounded-lg bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] flex items-center justify-center">
              <Printer className="w-4 h-4 text-[var(--pw-accent)]" />
            </div>
            <span className="font-[family-name:var(--font-editorial)] font-bold text-lg">
              PrintWeb
            </span>
          </Link>
          <span className="text-[var(--pw-border-strong)]">|</span>
          <Link
            to="/"
            className="text-xs font-semibold text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar ao Workspace
          </Link>
        </div>

        {isAuthenticated && userProfile?.username && (
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--pw-ink)]">
            <div className="w-7 h-7 rounded-full bg-[var(--pw-accent)] text-[#FFFDF9] flex items-center justify-center text-xs font-bold uppercase">
              {userProfile.username[0]}
            </div>
            <span className="hidden sm:inline">{userProfile.username}</span>
          </div>
        )}
      </header>

      {/* Conteúdo */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="font-[family-name:var(--font-editorial)] text-3xl sm:text-4xl font-bold text-[var(--pw-ink)] tracking-tight">
            Planos simples para estudar sem limites
          </h1>
          <p className="text-sm text-[var(--pw-ink-muted)] leading-relaxed">
            Comece gratuitamente e libere gerações com IA sem marca d&apos;água pagando uma única vez via PIX ou Cartão.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Card Plano Gratuito */}
          <div className="bg-[var(--pw-paper)] rounded-2xl border border-[var(--pw-border)] p-7 sm:p-8 flex flex-col shadow-xs">
            <div className="space-y-1.5 mb-6">
              <h2 className="font-[family-name:var(--font-editorial)] text-2xl font-bold text-[var(--pw-ink)]">
                Plano Básico
              </h2>
              <p className="text-xs text-[var(--pw-ink-muted)]">
                Para experimentar e criar suas fichas do dia a dia.
              </p>
            </div>

            <div className="flex items-baseline gap-1.5 mb-6 pb-6 border-b border-[var(--pw-border)]">
              <span className="text-3xl font-bold text-[var(--pw-ink)]">Grátis</span>
              <span className="text-xs text-[var(--pw-ink-subtle)]">/ para sempre</span>
            </div>

            <ul className="space-y-3.5 mb-8 flex-1 text-sm text-[var(--pw-ink-muted)]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--pw-accent)] shrink-0" />
                Criação, edição visual e exportação em PDF A4
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--pw-accent)] shrink-0" />
                30 gerações com IA por dia
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--pw-accent)] shrink-0" />
                Todos os temas editoriais e mapas mentais
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--pw-accent)] shrink-0" />
                Inclui marca d&apos;água discreta ao imprimir
              </li>
            </ul>

            {userProfile && !userProfile.isPremium ? (
              <button
                type="button"
                disabled
                className="w-full py-3 rounded-xl text-xs font-semibold bg-[var(--pw-surface)] border border-[var(--pw-border)] text-[var(--pw-ink-subtle)] cursor-not-allowed"
              >
                Plano Atual
              </button>
            ) : (
              <Link
                to="/"
                className="w-full py-3 rounded-xl text-xs font-semibold bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border-strong)] text-[var(--pw-ink)] text-center block transition-colors"
              >
                Começar Grátis
              </Link>
            )}
          </div>

          {/* Card Pacotes Premium */}
          <div className="bg-[var(--pw-paper)] rounded-2xl border-2 border-[var(--pw-accent)] p-7 sm:p-8 flex flex-col relative shadow-md">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[var(--pw-accent)] text-[#FFFDF9] text-[10px] font-bold uppercase tracking-wider">
              Mais Popular
            </span>

            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="space-y-1">
                <h2 className="font-[family-name:var(--font-editorial)] text-2xl font-bold text-[var(--pw-ink)] flex items-center gap-2">
                  Pacotes Premium
                </h2>
                <p className="text-xs text-[var(--pw-ink-muted)]">
                  Pagamento único via PIX ou parcelamento no cartão.
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-2xl font-bold text-[var(--pw-ink)]">R$ {activePlan.price}</span>
                <span className="block text-[10px] text-[var(--pw-ink-subtle)]">
                  {activePlan.months === 1 ? "1 mês" : `${activePlan.months} meses`}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 mb-5">
              {plans.map((p) => {
                const selected = selectedPlan === p.months;
                return (
                  <label
                    key={p.months}
                    className={`relative flex items-center justify-between p-3.5 rounded-xl cursor-pointer border transition-all ${
                      selected
                        ? "border-[var(--pw-accent)] bg-[var(--pw-accent-soft)]/45"
                        : "border-[var(--pw-border)] bg-[var(--pw-surface)] hover:border-[var(--pw-border-strong)]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          selected ? "border-[var(--pw-accent)]" : "border-[var(--pw-ink-subtle)]"
                        }`}
                      >
                        {selected && <div className="w-2 h-2 bg-[var(--pw-accent)] rounded-full" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[var(--pw-ink)]">{p.name}</span>
                          {p.tag && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]">
                              {p.tag}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[var(--pw-ink-muted)]">
                          {p.months > 1 ? "Parcelamento disponível" : "PIX / Cartão"}
                        </span>
                      </div>
                    </div>

                    <span className="text-base font-bold text-[var(--pw-ink)]">R$ {p.price}</span>

                    <input
                      type="radio"
                      name="plan"
                      className="hidden"
                      checked={selected}
                      onChange={() => setSelectedPlan(p.months)}
                    />
                  </label>
                );
              })}
            </div>

            <p className="text-xs text-[var(--pw-accent-strong)] mb-5 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[var(--pw-accent)]" />
              Libere todo o poder da IA, sem marca d&apos;água nos PDFs.
            </p>

            <button
              type="button"
              onClick={handleSubscribe}
              disabled={loading || userProfile?.isPremium}
              className={`w-full mt-auto py-3.5 rounded-xl text-xs sm:text-sm font-semibold transition-opacity flex justify-center items-center gap-2 ${
                userProfile?.isPremium
                  ? "bg-[var(--pw-surface)] border border-[var(--pw-border)] text-[var(--pw-ink-subtle)] cursor-not-allowed"
                  : "bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
              }`}
            >
              {userProfile?.isPremium ? (
                userProfile.subscriptionExpiresAt ? (
                  `Plano ativo até ${new Date(userProfile.subscriptionExpiresAt).toLocaleDateString("pt-BR")}`
                ) : (
                  "Você já é Premium"
                )
              ) : loading ? (
                "Gerando pagamento..."
              ) : (
                <>
                  Assinar Agora
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[var(--pw-ink-subtle)] flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[var(--pw-accent)]" />
          Pagamento seguro via Mercado Pago • Liberação imediata após confirmação.
        </p>

        <footer className="pt-6 border-t border-[var(--pw-border)] flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-[var(--pw-ink-muted)]">
          <Link to="/termos" className="hover:text-[var(--pw-ink)] transition-colors">
            Termos de Uso
          </Link>
          <Link to="/privacidade" className="hover:text-[var(--pw-ink)] transition-colors">
            Política de Privacidade
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-cookie-preferences"))}
            className="hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
          >
            Preferências de Cookies
          </button>
        </footer>
      </main>
    </div>
  );
}
