import { Ingredient } from '../types';
import { motion } from 'motion/react';
import { DollarSign, ArrowDown, ArrowUp, AlertCircle, Save } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

interface Props {
  ingredients: Ingredient[];
  onUpdate: (ingredients: Ingredient[]) => void;
}

export default function PriceWatcher({ ingredients, onUpdate }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempMin, setTempMin] = useState<string>('');
  const [tempMax, setTempMax] = useState<string>('');

  const handleStartEdit = (ing: Ingredient) => {
    setEditingId(ing.id);
    setTempMin(ing.minPrice?.toString() || '');
    setTempMax(ing.maxPrice?.toString() || '');
  };

  const handleSave = (id: string) => {
    const min = parseFloat(tempMin);
    const max = parseFloat(tempMax);

    const updated = ingredients.map(ing => {
      if (ing.id === id) {
        return {
          ...ing,
          minPrice: isNaN(min) ? undefined : min,
          maxPrice: isNaN(max) ? undefined : max
        };
      }
      return ing;
    });

    onUpdate(updated);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-2">
          <DollarSign className="text-brand-blue w-6 h-6" />
          <h2 className="text-2xl font-display font-bold text-gray-800">Monitor de Preços</h2>
        </div>
        <p className="text-gray-500 text-sm">Defina os limites aceitáveis para o custo unitário de cada ingrediente.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ingredients.map((ing) => {
          const isOver = ing.maxPrice && ing.unitPrice > ing.maxPrice;
          const isUnder = ing.minPrice && ing.unitPrice < ing.minPrice;
          const isEditing = editingId === ing.id;

          return (
            <motion.div
              layout
              key={ing.id}
              className={cn(
                "bg-white rounded-2xl p-5 shadow-sm border-2 transition-all",
                isOver ? "border-red-100 bg-red-50/10" : "border-gray-50",
                isUnder ? "border-blue-100 bg-blue-50/10" : ""
              )}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{ing.name}</h3>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-tighter">
                    Preço Atual: R$ {ing.unitPrice.toFixed(2)} / {ing.unitType}
                  </p>
                </div>
                {isEditing ? (
                  <button
                    onClick={() => handleSave(ing.id)}
                    className="p-2 bg-brand-yellow text-brand-blue rounded-xl hover:scale-105 transition-transform"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => handleStartEdit(ing)}
                    className="text-brand-blue/50 hover:text-brand-blue text-xs font-bold uppercase"
                  >
                    Editar Limites
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                    <ArrowDown className="w-3 h-3 text-blue-500" /> Mínimo
                  </span>
                  {isEditing ? (
                    <input
                      type="number"
                      value={tempMin}
                      onChange={(e) => setTempMin(e.target.value)}
                      className="w-full bg-gray-50 border-none rounded-lg p-2 text-sm focus:ring-2 ring-brand-blue/20"
                      placeholder="Ex: 2.50"
                    />
                  ) : (
                    <p className="font-display font-bold text-gray-700">
                      {ing.minPrice ? `R$ ${ing.minPrice.toFixed(2)}` : '---'}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                    <ArrowUp className="w-3 h-3 text-red-500" /> Máximo
                  </span>
                  {isEditing ? (
                    <input
                      type="number"
                      value={tempMax}
                      onChange={(e) => setTempMax(e.target.value)}
                      className="w-full bg-gray-50 border-none rounded-lg p-2 text-sm focus:ring-2 ring-brand-blue/20"
                      placeholder="Ex: 5.00"
                    />
                  ) : (
                    <p className="font-display font-bold text-gray-700">
                      {ing.maxPrice ? `R$ ${ing.maxPrice.toFixed(2)}` : '---'}
                    </p>
                  )}
                </div>
              </div>

              {(isOver || isUnder) && (
                <div className={cn(
                  "mt-4 p-3 rounded-xl flex items-center gap-2 text-xs font-bold",
                  isOver ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"
                )}>
                  <AlertCircle className="w-4 h-4" />
                  <span>
                    {isOver ? "PREÇO ACIMA DO LIMITE!" : "PREÇO ABAIXO DO MÍNIMO!"}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
