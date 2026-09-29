import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-slate-800/80 border border-slate-700/60 rounded-2xl p-8 shadow-2xl backdrop-blur-sm">
        <div className="w-16 h-16 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-blue-500/20">
          <span className="text-3xl font-bold">404</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-100 mb-2">Página não encontrada</h1>
        <p className="text-slate-400 text-sm mb-6">
          O link que você tentou acessar não existe ou foi removido.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-blue-500/20"
        >
          Voltar para o Editor
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
