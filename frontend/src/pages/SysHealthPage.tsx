import React, { useEffect, useState } from 'react';
import { fetchWithAuth } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Users, Crown, Trash2, Activity, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SysHealthPage() {
  const { userProfile, isAuthenticated, isInitializing } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isInitializing) return;
    const userRole = userProfile?.role?.toLowerCase();
    const isAdmin = userRole === 'admin' || userRole === 'super_admin';
    if (!isAuthenticated || !isAdmin) {
      setError(true);
      return;
    }

    const loadMetrics = async () => {
      try {
        const res = await fetchWithAuth('/api/sys-health-check-m9x2/metrics');
        if (res.ok) {
          const data = await res.json();
          setMetrics(data);
        } else {
          setError(true);
        }
      } catch (e) {
        setError(true);
      }
    };
    loadMetrics();
  }, [isAuthenticated, userProfile, isInitializing]);

  if (isInitializing) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;
  }

  if (error || !metrics) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center text-slate-500">
        <h1 className="text-4xl font-bold mb-2">404</h1>
        <p>Page Not Found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Core System Metrics</h1>
            <p className="text-slate-500 text-sm mt-1">Administrative system metrics overview.</p>
          </div>
          <Link to="/" className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50">
            Exit Panel
          </Link>
        </header>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center">
              <Users className="w-6 h-6 text-sky-600" />
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900">{metrics.totalUsers}</div>
              <div className="text-sm font-medium text-slate-500">Total Users</div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
              <Crown className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900">{metrics.premiumUsers}</div>
              <div className="text-sm font-medium text-slate-500">Premium Subscribers</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center">
              <Trash2 className="w-6 h-6 text-rose-600" />
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900">{metrics.deletedUsers}</div>
              <div className="text-sm font-medium text-slate-500">Deleted Accounts</div>
            </div>
          </div>
        </div>

        {/* Tabela de Usuários */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Activity className="w-5 h-5 text-slate-500" />
              User Database
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Username</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">AI Usages</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.users.map((u: any) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-mono text-xs">{u.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{u.username}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">
                      {u.deletedAt ? (
                         <span className="px-2.5 py-1 bg-rose-100 text-rose-700 rounded-full text-xs font-bold">Deleted</span>
                      ) : (u.isPremium ?? u.premium) ? (
                        <span className="px-2.5 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold flex items-center gap-1 w-max">
                          <Crown className="w-3 h-3" /> Premium
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold">Free</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono">{u.aiUsageCount ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
      </div>
    </div>
  );
}
