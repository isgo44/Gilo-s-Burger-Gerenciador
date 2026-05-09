/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, AlertCircle, PackageSearch } from 'lucide-react';
import { Ingredient, UnitType, IngredientStatus } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  ingredients: Ingredient[];
  onUpdate: (ingredients: Ingredient[]) => void;
}

export default function IngredientManager({ ingredients, onUpdate }: Props) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    totalPrice: '',
    totalQuantity: '',
    unitType: 'UN' as UnitType,
  });

  const resetForm = () => {
    setFormData({ name: '', totalPrice: '', totalQuantity: '', unitType: 'UN' });
    setIsAdding(false);
    setEditingId(null);
  };

  const calculateUnitPrice = (total: string, qty: string) => {
    const t = parseFloat(total);
    const q = parseFloat(qty);
    if (!isNaN(t) && !isNaN(q) && q > 0) {
      return t / q;
    }
    return 0;
  };

  const handleSave = () => {
    if (!formData.name || !formData.totalPrice || !formData.totalQuantity) return;

    const unitPrice = calculateUnitPrice(formData.totalPrice, formData.totalQuantity);
    
    if (editingId) {
      const updated = ingredients.map(ing => 
        ing.id === editingId 
          ? { 
              ...ing, 
              name: formData.name, 
              totalPrice: parseFloat(formData.totalPrice), 
              totalQuantity: parseFloat(formData.totalQuantity),
              // Se a quantidade total diminuiu para menos do que temos no estoque atual, ajustamos.
              // Caso contrário, mantemos a quantidade atual como está.
              currentQuantity: Math.min(ing.currentQuantity ?? parseFloat(formData.totalQuantity), parseFloat(formData.totalQuantity)),
              unitPrice,
              unitType: formData.unitType,
              updatedAt: Date.now()
            } 
          : ing
      );
      onUpdate(updated);
    } else {
      const newIng: Ingredient = {
        id: Math.random().toString(36).substring(2, 9),
        name: formData.name,
        totalPrice: parseFloat(formData.totalPrice),
        totalQuantity: parseFloat(formData.totalQuantity),
        currentQuantity: parseFloat(formData.totalQuantity),
        unitPrice,
        unitType: formData.unitType,
        status: 'in_stock',
        updatedAt: Date.now(),
      };
      onUpdate([...ingredients, newIng]);
    }
    resetForm();
  };

  const handleEdit = (ing: Ingredient) => {
    setFormData({
      name: ing.name,
      totalPrice: ing.totalPrice.toString(),
      totalQuantity: ing.totalQuantity.toString(),
      unitType: ing.unitType,
    });
    setEditingId(ing.id);
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if(confirm('Deseja realmente remover este produto?')) {
      onUpdate(ingredients.filter(ing => ing.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-800">Cadastro de Itens</h2>
          <p className="text-gray-500">Adicione ou edite os insumos para sua produção</p>
        </div>
        {!isAdding && (
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-brand-blue text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold hover:bg-blue-800 transition-all active:scale-95 shadow-lg shadow-blue-900/20"
          >
            <Plus className="w-5 h-5" />
            Novo Item
          </button>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white p-8 rounded-3xl shadow-xl border-2 border-brand-blue/10 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-2">
               <button onClick={resetForm} className="text-gray-400 hover:text-red-500 p-2">
                 <X className="w-6 h-6" />
               </button>
            </div>

            <h3 className="text-xl font-display font-bold mb-6 text-brand-blue">
              {editingId ? 'Editar Item' : 'Novo Cadastro'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 ml-1">Nome do Produto</label>
                <input 
                  type="text"
                  placeholder="Ex: Pão de Hambúrguer"
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-brand-blue focus:bg-white rounded-2xl p-4 outline-none transition-all"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 ml-1">Unidade de Medida</label>
                <div className="flex gap-2">
                  {['UN', 'KG', 'L'].map(type => (
                    <button
                      key={type}
                      onClick={() => setFormData({...formData, unitType: type as UnitType})}
                      className={cn(
                        "flex-1 py-3 rounded-2xl font-bold transition-all border-2",
                        formData.unitType === type 
                          ? "bg-brand-blue text-white border-brand-blue" 
                          : "bg-gray-50 text-gray-400 border-transparent hover:border-gray-200"
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 ml-1">Preço Total Pago (R$)</label>
                <input 
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-brand-blue focus:bg-white rounded-2xl p-4 outline-none transition-all"
                  value={formData.totalPrice}
                  onChange={e => setFormData({...formData, totalPrice: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 ml-1">Quantidade Adquirida</label>
                <input 
                  type="number"
                  placeholder="0"
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-brand-blue focus:bg-white rounded-2xl p-4 outline-none transition-all"
                  value={formData.totalQuantity}
                  onChange={e => setFormData({...formData, totalQuantity: e.target.value})}
                />
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
              <div className="text-gray-500">
                {formData.totalPrice && formData.totalQuantity && (
                  <div className="flex items-center gap-2">
                     <AlertCircle className="w-4 h-4 text-brand-blue" />
                     <span>Preço Unitário: <b className="text-brand-blue">R$ {calculateUnitPrice(formData.totalPrice, formData.totalQuantity).toFixed(2)}</b> per {formData.unitType}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={resetForm}
                  className="px-6 py-3 rounded-2xl font-bold text-gray-400 hover:text-gray-600"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSave}
                  disabled={!formData.name || !formData.totalPrice || !formData.totalQuantity}
                  className="bg-brand-blue disabled:opacity-50 text-white px-10 py-3 rounded-2xl font-bold hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/20"
                >
                  Salvar
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {ingredients.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
            <PackageSearch className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-xl font-display font-bold text-gray-400">Nenhum produto cadastrado</h3>
            <p className="text-gray-300">Comece adicionando seu primeiro item acima</p>
          </div>
        ) : (
          ingredients.map(ing => (
            <motion.div
              layout
              key={ing.id}
              className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:border-brand-blue/30 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-brand-blue/5 flex items-center justify-center text-brand-blue font-bold text-xl uppercase">
                    {ing.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{ing.name}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm font-medium">
                      <span className="text-gray-500 font-bold">Total: {ing.totalQuantity} {ing.unitType}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-200" />
                      <span className="text-gray-400 font-normal">Atual: {ing.currentQuantity ?? ing.totalQuantity} {ing.unitType}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-200" />
                      <span className="text-brand-blue/80 font-bold">R$ {ing.totalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button 
                    onClick={() => handleEdit(ing)}
                    className="p-2 text-gray-400 hover:text-brand-blue hover:bg-brand-blue/5 rounded-xl transition-all"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleDelete(ing.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50/50 rounded-xl transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 flex justify-between items-center">
                <div className="space-y-1">
                   <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Custo Unitário</p>
                   <p className="text-xl font-display font-bold text-brand-blue">R$ {ing.unitPrice.toFixed(2)}</p>
                </div>
                <div className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  ing.status === 'in_stock' ? "bg-green-100 text-green-700" :
                  ing.status === 'running_out' ? "bg-yellow-100 text-yellow-700" :
                  "bg-red-100 text-red-700"
                )}>
                  {ing.status === 'in_stock' ? 'Em estoque' : 
                   ing.status === 'running_out' ? 'Acabando' : 'Em falta'}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
