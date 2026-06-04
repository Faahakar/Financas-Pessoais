'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Wallet, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import { Summary, MonthlyData, CategoryData } from '@/types';
import MonthlyChart from '@/components/charts/MonthlyChart';
import CategoryChart from '@/components/charts/CategoryChart';

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function currency(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

export default function DashboardPage() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [monthly, setMonthly] = useState<MonthlyData[]>([]);
  const [byCategory, setByCategory] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      setLoading(true);
      try {
        const [s, m, c] = await Promise.all([
          api.get<Summary>(`/dashboard/summary?year=${year}&month=${month}`),
          api.get<MonthlyData[]>(`/dashboard/monthly?year=${year}`),
          api.get<CategoryData[]>(`/dashboard/by-category?year=${year}&month=${month}`),
        ]);
        setSummary(s.data);
        setMonthly(m.data);
        setByCategory(c.data);
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, [year, month]);

  function prevMonth() {
    if (month === 1) { setMonth(12); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 12) { setMonth(1); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  const cards = [
    {
      label: 'Receitas',
      value: summary?.income ?? 0,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Despesas',
      value: summary?.expense ?? 0,
      icon: TrendingDown,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
      iconColor: 'text-rose-600',
    },
    {
      label: 'Saldo',
      value: summary?.balance ?? 0,
      icon: Wallet,
      color: (summary?.balance ?? 0) >= 0 ? 'text-blue-600' : 'text-rose-600',
      bg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Visão geral das suas finanças</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
          <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg transition">
            <ChevronLeft size={16} className="text-gray-500" />
          </button>
          <span className="text-sm font-medium text-gray-700 w-36 text-center">
            {MONTHS[month - 1]} {year}
          </span>
          <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-lg transition">
            <ChevronRight size={16} className="text-gray-500" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {cards.map(({ label, value, icon: Icon, color, bg, iconColor }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{label}</p>
                <p className={`text-2xl font-bold mt-1 ${color}`}>
                  {loading ? (
                    <span className="inline-block w-24 h-7 bg-gray-100 rounded animate-pulse" />
                  ) : (
                    currency(value)
                  )}
                </p>
              </div>
              <div className={`${bg} p-3 rounded-xl`}>
                <Icon size={22} className={iconColor} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-5">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-5">
            Receitas vs Despesas — {year}
          </h2>
          {loading ? (
            <div className="h-[300px] flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <MonthlyChart data={monthly} />
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-1">Despesas por Categoria</h2>
          <p className="text-xs text-gray-400 mb-3">{MONTHS[month - 1]} {year}</p>
          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <CategoryChart data={byCategory} type="expense" />
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Receitas por Categoria</h2>
        <p className="text-xs text-gray-400 mb-3">{MONTHS[month - 1]} {year}</p>
        {loading ? (
          <div className="h-48 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="max-w-sm mx-auto">
            <CategoryChart data={byCategory} type="income" />
          </div>
        )}
      </div>
    </div>
  );
}
