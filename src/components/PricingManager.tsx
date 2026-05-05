/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { 
  BarChart3, 
  Trash2, 
  Plus, 
  ChevronRight, 
  Percent, 
  DollarSign, 
  ShoppingBag,
  Layers,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { Ingredient, FinishedProduct, FormulationItem } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  ingredients: Ingredient[];
  products: FinishedProduct[];
  onUpdate: (products: FinishedProduct[]) => void;
}

export default function PricingManager({ ingredients, products, onUpdate }: Props) {
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedItems, setSelectedItems] = useState<FormulationItem[]>([]);
  const [profitMargin, setProfitMargin] = useState(100); // 100% markup default
  const [sellingPriceInput, setSellingPriceInput] = useState('');

  const currentCost = useMemo(() => {
    return selectedItems.reduce((acc, item) => {
      const ing = ingredients.find(i => i.id === item.ingredientId);
      return acc + (ing ? ing.unitPrice * item.amount : 0);
    }, 0);
  }, [selectedItems, ingredients]);

  const calculatedSellingPrice = currentCost * (1 + profitMargin / 100);

  const addItemIngredient = (id: string) => {
    if (selectedItems.find(i => i.ingredientId === id)) return;
    setSelectedItems([...selectedItems, { ingredientId: id, amount: 1 }]);
  };

  const removeItemIngredient = (id: string) => {
    setSelectedItems(selectedItems.filter(i => i.ingredientId !== id));
  };

  const updateItemAmount = (id: string, amount: number) => {
    setSelectedItems(selectedItems.map(i => i.ingredientId === id ? { ...i, amount } : i));
  };

  const saveProduct = () => {
    if (!newTitle || selectedItems.length === 0) return;
    
    const finalSellingPrice = sellingPriceInput ? parseFloat(sellingPriceInput) : calculatedSellingPrice;
    
    const product: FinishedProduct = {
      id: Math.random().toString(36).substring(2, 9),
      name: newTitle,
      items: selectedItems,
      costPrice: currentCost,
      sellingPrice: finalSellingPrice,
      profitMargin: profitMargin,
      updatedAt: Date.now()
    };

    onUpdate([...products, product]);
    resetForm();
  };

  const resetForm = () => {
    setIsCreating(false);
    setNewTitle('');
    setSelectedItems([]);
    setProfitMargin(100);
    setSellingPriceInput('');
  };

  return (
    <div className="space-y-8">
      {/* Action Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-800">Precificação</h2>
          <p className="text-gray-500">Transforme seus ingredientes em produtos lucrativos</p>
        </div>
        {!isCreating && (
          <button 
            onClick={() => setIsCreating(true)}
            className="group bg-brand-blue text-white px-8 py-3 rounded-2xl flex items-center gap-3 font-bold hover:bg-blue-800 transition-all shadow-lg active:scale-95"
          >
            <ShoppingBag className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            Criar Produto Final
          </button>
        )}
      </div>

      <AnimatePresence>
        {isCreating && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="grid grid-cols-1 xl:grid-cols-3 gap-8"
          >
            {/* Left: Ingredient Selector */}
            <div className="xl:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-fit">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-brand-blue" /> Selecionar Ingredientes
              </h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {ingredients.map(ing => {
                  const isSelected = !!selectedItems.find(i => i.ingredientId === ing.id);
                  return (
                    <button
                      key={ing.id}
                      onClick={() => isSelected ? removeItemIngredient(ing.id) : addItemIngredient(ing.id)}
                      className={cn(
                        "w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all text-left",
                        isSelected 
                          ? "bg-brand-blue/5 border-brand-blue text-brand-blue" 
                          : "bg-gray-50 border-transparent text-gray-600 hover:border-gray-200"
                      )}
                    >
                      <span className="font-bold">{ing.name}</span>
                      <span className="text-xs opacity-60">R$ {ing.unitPrice.toFixed(2)}/{ing.unitType}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Middle: Formulation and Pricing */}
            <div className="xl:col-span-2 space-y-6">
              <div className="bg-white p-8 rounded-3xl shadow-xl border-2 border-brand-blue/5">
                <input 
                  type="text" 
                  placeholder="Nome do Novo Produto (Ex: Big Gilo Special)"
                  className="w-full text-2xl font-display font-bold border-b-2 border-gray-100 focus:border-brand-blue outline-none pb-2 mb-8"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                />

                <div className="space-y-4 mb-8">
                  <h4 className="text-xs uppercase font-bold text-gray-400 tracking-widest flex items-center gap-2">
                    <Layers className="w-4 h-4" /> Composição do Produto
                  </h4>
                  {selectedItems.length === 0 ? (
                    <p className="text-gray-400 italic py-4">Selecione ingredientes à esquerda para começar...</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedItems.map(item => {
                        const ing = ingredients.find(i => i.id === item.ingredientId);
                        if (!ing) return null;
                        return (
                          <div key={item.ingredientId} className="flex items-center gap-4 bg-gray-50 p-3 rounded-2xl group">
                            <span className="flex-1 font-bold text-gray-700">{ing.name}</span>
                            <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-xl shadow-sm">
                              <input 
                                type="number" 
                                className="w-16 text-center text-brand-blue font-bold outline-none"
                                value={item.amount}
                                onChange={e => updateItemAmount(item.ingredientId, parseFloat(e.target.value) || 0)}
                              />
                              <span className="text-xs text-gray-400 font-bold">{ing.unitType}</span>
                            </div>
                            <span className="text-sm font-bold text-gray-400 w-24 text-right">
                              R$ {(ing.unitPrice * item.amount).toFixed(2)}
                            </span>
                            <button 
                              onClick={() => removeItemIngredient(item.ingredientId)}
                              className="p-1 px-2 text-gray-300 hover:text-red-500"
                            >
                              <XCircleIcon className="w-5 h-5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Pricing Calculator Card */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-brand-blue text-white p-8 rounded-3xl shadow-xl shadow-blue-900/20">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-blue-200 text-xs font-bold uppercase tracking-widest">Preço de Custo</p>
                      <p className="text-4xl font-display font-bold italic">R$ {currentCost.toFixed(2)}</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-blue-200">
                         <span>Markup / Lucro</span>
                         <span>{profitMargin}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="500"
                        className="w-full h-2 bg-blue-900/50 rounded-lg appearance-none cursor-pointer accent-brand-yellow"
                        value={profitMargin}
                        onChange={e => setProfitMargin(parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end border-l border-white/10 pl-6">
                    <div className="text-right space-y-1">
                      <p className="text-brand-yellow text-xs font-bold uppercase tracking-widest">Sugestão de Venda</p>
                      <p className="text-3xl font-display font-bold">R$ {calculatedSellingPrice.toFixed(2)}</p>
                    </div>

                    <div className="w-full mt-4 flex items-center bg-white/10 rounded-2xl p-4 gap-3">
                      <DollarSign className="w-5 h-5 text-brand-yellow" />
                      <input 
                        type="number"
                        placeholder="Preço Final"
                        className="bg-transparent border-none outline-none font-bold text-white placeholder-white/30 text-lg w-full"
                        value={sellingPriceInput}
                        onChange={e => setSellingPriceInput(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex gap-4">
                   <button 
                    onClick={resetForm}
                    className="flex-1 py-4 text-gray-400 font-bold hover:text-gray-600 transition-all"
                   >
                     Descartar
                   </button>
                   <button 
                    onClick={saveProduct}
                    disabled={!newTitle || selectedItems.length === 0}
                    className="flex-[2] bg-brand-yellow text-brand-blue py-4 rounded-2xl font-bold text-lg hover:brightness-105 active:scale-[0.98] transition-all shadow-lg"
                   >
                     Salvar Produto Final
                   </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Grid */}
      <div>
        <div className="flex items-center gap-2 mb-6">
           <BarChart3 className="text-brand-blue w-6 h-6" />
           <h3 className="text-xl font-display font-bold text-gray-800">Produtos Precificados</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
               <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
               <h3 className="text-xl font-display font-bold text-gray-400">Nenhum produto precificado</h3>
            </div>
          ) : (
            products.map(prod => (
              <motion.div
                layout
                key={prod.id}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-xl transition-all"
              >
                <div className="p-6">
                   <div className="flex justify-between items-start mb-4">
                      <h4 className="text-lg font-bold text-gray-800">{prod.name}</h4>
                      <button 
                        onClick={() => onUpdate(products.filter(p => p.id !== prod.id))}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                         <Trash2 className="w-5 h-5" />
                      </button>
                   </div>

                   <div className="flex items-center gap-2 text-sm text-gray-400 mb-6 font-medium">
                      <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" /> {prod.items.length} itens</span>
                      <span className="w-1 h-1 rounded-full bg-gray-200" />
                      <span>{new Date(prod.updatedAt).toLocaleDateString()}</span>
                   </div>

                   <div className="grid grid-cols-2 gap-3 mb-6">
                      <div className="bg-gray-50 rounded-2xl p-4">
                         <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">Custo</p>
                         <p className="text-lg font-bold text-gray-600">R$ {prod.costPrice.toFixed(2)}</p>
                      </div>
                      <div className="bg-green-50 rounded-2xl p-4">
                         <p className="text-[10px] font-bold uppercase text-green-400 tracking-wider">Lucro</p>
                         <p className="text-lg font-bold text-green-600">{( (prod.sellingPrice / prod.costPrice - 1) * 100).toFixed(0)}%</p>
                      </div>
                   </div>

                   <div className="bg-brand-blue text-white rounded-2xl p-6 flex justify-between items-center relative overflow-hidden group">
                      <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                         <TrendingUp className="w-24 h-24" />
                      </div>
                      <div className="relative z-10">
                         <p className="text-xs font-bold text-blue-200 uppercase tracking-widest">Preço de Venda</p>
                         <p className="text-2xl font-display font-bold">R$ {prod.sellingPrice.toFixed(2)}</p>
                      </div>
                      <div className="relative z-10 bg-brand-yellow text-brand-blue p-2 rounded-xl">
                        <ArrowRight className="w-5 h-5" />
                      </div>
                   </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function XCircleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  );
}
