/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Ingredient, IngredientStatus } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { CheckCircle2, AlertTriangle, XCircle, Search } from 'lucide-react';
import { useState } from 'react';

interface Props {
  ingredients: Ingredient[];
  onUpdate: (ingredients: Ingredient[]) => void;
}

export default function StockManager({ ingredients, onUpdate }: Props) {
  const [searchTerm, setSearchTerm] = useState('');

  const updateStatus = (id: string, status: IngredientStatus) => {
    const updated = ingredients.map(ing => 
      ing.id === id ? { ...ing, status } : ing
    );
    onUpdate(updated);
  };

  const filteredIngredients = ingredients.filter(ing => 
    ing.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: ingredients.length,
    ok: ingredients.filter(i => i.status === 'in_stock').length,
    low: ingredients.filter(i => i.status === 'running_out').length,
    out: ingredients.filter(i => i.status === 'out_of_stock').length,
  };

  return (
    <div className="space-y-6">
      {/* Stats Board */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Itens', value: stats.total, color: 'text-brand-blue', bg: 'bg-white' },
          { label: 'Em Dia', value: stats.ok, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Atenção', value: stats.low, color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { label: 'Faltando', value: stats.out, color: 'text-red-600', bg: 'bg-red-50' }
        ].map((s, idx) => (
          <div key={idx} className={cn("p-6 rounded-3xl shadow-sm border border-gray-100", s.bg)}>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">{s.label}</p>
            <p className={cn("text-3xl font-display font-bold", s.color)}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
        <Search className="text-gray-400 w-5 h-5 ml-2" />
        <input 
          type="text" 
          placeholder="Buscar produtos no estoque..."
          className="flex-1 bg-transparent border-none outline-none p-2 text-gray-700 font-medium"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Produto</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Status Atual</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredIngredients.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-gray-400 font-medium">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              ) : (
                filteredIngredients.map(ing => (
                  <tr key={ing.id} className="group hover:bg-gray-50/50 transition-all">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          ing.status === 'in_stock' ? "bg-green-500" :
                          ing.status === 'running_out' ? "bg-yellow-500" : "bg-red-500"
                        )} />
                        <div>
                          <p className="font-bold text-gray-800">{ing.name}</p>
                          <p className="text-xs text-gray-400">{ing.totalQuantity} {ing.unitType} registrados</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest",
                        ing.status === 'in_stock' ? "bg-green-100 text-green-700" :
                        ing.status === 'running_out' ? "bg-yellow-100 text-yellow-700" :
                        "bg-red-100 text-red-700"
                      )}>
                        {ing.status === 'in_stock' ? 'Disponível' : 
                         ing.status === 'running_out' ? 'Estoque Baixo' : 'Indisponível'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        {[
                          { status: 'in_stock', icon: CheckCircle2, color: 'hover:text-green-600 hover:bg-green-50', label: 'Em estoque' },
                          { status: 'running_out', icon: AlertTriangle, color: 'hover:text-yellow-600 hover:bg-yellow-50', label: 'Acabando' },
                          { status: 'out_of_stock', icon: XCircle, color: 'hover:text-red-600 hover:bg-red-50', label: 'Esgotado' }
                        ].map((btn) => (
                          <button
                            key={btn.status}
                            onClick={() => updateStatus(ing.id, btn.status as IngredientStatus)}
                            title={btn.label}
                            className={cn(
                              "p-2 rounded-xl transition-all border-2 border-transparent",
                              ing.status === btn.status 
                                ? "bg-gray-100 text-gray-800 border-gray-200" 
                                : `text-gray-300 ${btn.color}`
                            )}
                          >
                            <btn.icon className="w-5 h-5" />
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
