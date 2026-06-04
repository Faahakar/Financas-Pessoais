'use client';

import { useState, useEffect, useOptimistic, startTransition } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '@/lib/api';
import { Category, TransactionType } from '@/types';

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
  '#6366f1', '#14b8a6', '#f59e0b', '#84cc16',
];

interface FormData {
  name: string;
  type: TransactionType;
  color: string;
}

const blank: FormData = { name: '', type: 'expense', color: '#6366f1' };

function CategoryCard({
  category,
  onEdit,
  onDelete,
}: {
  category: Category;
  onEdit: (c: Category) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex items-center justify-between bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow transition">
      <div className="flex items-center gap-3">
        <div
          className="w-3.5 h-3.5 rounded-full shrink-0"
          style={{ backgroundColor: category.color }}
        />
        <span className="text-sm font-medium text-gray-900">{category.name}</span>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onEdit(category)}
          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={() => onDelete(category.id)}
          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [optimisticCategories, removeOptimistic] = useOptimistic(
    categories,
    (state, removedId: string) => state.filter((c) => c.id !== removedId),
  );

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<FormData>(blank);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchCategories() {
      setLoading(true);
      try {
        const { data } = await api.get<Category[]>('/categories');
        setCategories(data);
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();
  }, []);

  async function refetch() {
    const { data } = await api.get<Category[]>('/categories');
    setCategories(data);
  }

  function openCreate() {
    setForm(blank);
    setEditId(null);
    setShowModal(true);
  }

  function openEdit(c: Category) {
    setForm({ name: c.name, type: c.type, color: c.color });
    setEditId(c.id);
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/categories/${editId}`, form);
      } else {
        await api.post('/categories', form);
      }
      setShowModal(false);
      await refetch();
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(id: string) {
    if (!confirm('Excluir esta categoria?')) return;
    startTransition(async () => {
      removeOptimistic(id);
      await api.delete(`/categories/${id}`);
      await refetch();
    });
  }

  const income = optimisticCategories.filter((c) => c.type === 'income');
  const expense = optimisticCategories.filter((c) => c.type === 'expense');

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
          <p className="text-sm text-gray-500 mt-0.5">{optimisticCategories.length} categorias cadastradas</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition text-sm font-medium shadow-sm"
        >
          <Plus size={16} />
          Nova Categoria
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                Receitas ({income.length})
              </h2>
            </div>
            {income.length === 0 ? (
              <div className="bg-gray-50 rounded-xl p-6 text-center text-gray-400 text-sm border border-dashed border-gray-200">
                Nenhuma categoria de receita
              </div>
            ) : (
              <div className="space-y-2">
                {income.map((c) => (
                  <CategoryCard key={c.id} category={c} onEdit={openEdit} onDelete={handleDelete} />
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-rose-500" />
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                Despesas ({expense.length})
              </h2>
            </div>
            {expense.length === 0 ? (
              <div className="bg-gray-50 rounded-xl p-6 text-center text-gray-400 text-sm border border-dashed border-gray-200">
                Nenhuma categoria de despesa
              </div>
            ) : (
              <div className="space-y-2">
                {expense.map((c) => (
                  <CategoryCard key={c.id} category={c} onEdit={openEdit} onDelete={handleDelete} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">
                {editId ? 'Editar Categoria' : 'Nova Categoria'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg transition">
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Tipo</label>
                <div className="flex gap-2">
                  {(['expense', 'income'] as TransactionType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, type: t }))}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                        form.type === t
                          ? t === 'expense'
                            ? 'bg-rose-600 text-white'
                            : 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {t === 'expense' ? 'Despesa' : 'Receita'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Nome</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ex: Alimentação"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">Cor</label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, color }))}
                      className={`w-8 h-8 rounded-full transition hover:scale-110 ${
                        form.color === color ? 'ring-2 ring-offset-2 ring-gray-500 scale-110' : ''
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <div className="w-5 h-5 rounded-full" style={{ backgroundColor: form.color }} />
                  <span className="text-xs text-gray-500">Cor selecionada: {form.color}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {saving ? 'Salvando...' : editId ? 'Salvar' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
