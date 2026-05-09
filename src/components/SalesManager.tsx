import { Ingredient, FinishedProduct, Sale } from '../types';
import { motion } from 'motion/react';
import { ShoppingBag, Plus, Minus, CheckCircle2, History, Trash2 } from 'lucide-react';
import { useState, useMemo, memo } from 'react';
import { cn } from '../lib/utils';

interface Props {
  ingredients: Ingredient[];
  products: FinishedProduct[];
  sales: Sale[];
  onSale: (sale: Sale, updatedIngredients: Ingredient[]) => void;
  onClearHistory: () => void;
}

export default function SalesManager({ ingredients, products, sales, onSale, onClearHistory }: Props) {
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);

  const selectedProduct = useMemo(() => 
    products.find(p => p.id === selectedProductId),
    [products, selectedProductId]
  );

  const addToCart = () => {
    if (!selectedProduct) return;

    const existingIndex = cart.findIndex(item => item.productId === selectedProductId);
    if (existingIndex !== -1) {
      const updatedCart = [...cart];
      updatedCart[existingIndex] = {
        ...updatedCart[existingIndex],
        quantity: updatedCart[existingIndex].quantity + quantity,
        totalPrice: (updatedCart[existingIndex].quantity + quantity) * selectedProduct.sellingPrice
      };
      setCart(updatedCart);
    } else {
      const newItem: SaleItem = {
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        quantity,
        unitPrice: selectedProduct.sellingPrice,
        totalPrice: selectedProduct.sellingPrice * quantity
      };
      setCart([...cart, newItem]);
    }

    setSelectedProductId('');
    setQuantity(1);
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const cartTotal = useMemo(() => 
    cart.reduce((sum, item) => sum + item.totalPrice, 0),
    [cart]
  );

  const handleFinalizeSale = () => {
    if (cart.length === 0) return;

    // Calculate all deductions
    const updatedIngredients = [...ingredients];
    const ingredientsDeductedMap: Record<string, number> = {};

    cart.forEach(cartItem => {
      const product = products.find(p => p.id === cartItem.productId);
      if (!product) return;

      product.items.forEach(item => {
        const ingIndex = updatedIngredients.findIndex(i => i.id === item.ingredientId);
        if (ingIndex !== -1) {
          const deduction = item.amount * cartItem.quantity;
          
          updatedIngredients[ingIndex] = {
            ...updatedIngredients[ingIndex],
            currentQuantity: Math.max(0, (updatedIngredients[ingIndex].currentQuantity ?? updatedIngredients[ingIndex].totalQuantity) - deduction),
            updatedAt: Date.now()
          };
          
          // Update status
          const ing = updatedIngredients[ingIndex];
          if (ing.currentQuantity === 0) ing.status = 'out_of_stock';
          else if (ing.currentQuantity < ing.totalQuantity * 0.2) ing.status = 'running_out';
          else ing.status = 'in_stock';

          // Aggregate deductions for the sale record
          ingredientsDeductedMap[item.ingredientId] = (ingredientsDeductedMap[item.ingredientId] || 0) + deduction;
        }
      });
    });

    const ingredientsDeducted = Object.entries(ingredientsDeductedMap).map(([id, amount]) => ({
      ingredientId: id,
      amount
    }));

    const newSale: Sale = {
      id: crypto.randomUUID(),
      items: [...cart],
      totalAmount: cartTotal,
      ingredientsDeducted,
      timestamp: Date.now()
    };

    onSale(newSale, updatedIngredients);
    setIsSuccess(true);
    setCart([]);
    setTimeout(() => setIsSuccess(false), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Selection and Cart */}
      <div className="lg:col-span-1 space-y-6">
        {/* Selection Form */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <Plus className="text-brand-blue w-6 h-6" />
            <h2 className="text-2xl font-display font-bold text-gray-800">Adicionar Item</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Produto</label>
              <select 
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full bg-gray-50 border-none rounded-2xl p-4 text-gray-700 focus:ring-2 ring-brand-blue/20 transition-all cursor-pointer"
              >
                <option value="">Selecione...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} - R$ {p.sellingPrice.toFixed(2)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Quantidade</label>
              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-2">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 rounded-xl bg-white text-gray-600 flex items-center justify-center hover:bg-gray-100 transition-colors shadow-sm"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="flex-1 text-center text-xl font-display font-bold text-brand-blue">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 rounded-xl bg-white text-gray-600 flex items-center justify-center hover:bg-gray-100 transition-colors shadow-sm"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <button
              disabled={!selectedProductId}
              onClick={addToCart}
              className={cn(
                "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all",
                selectedProductId 
                  ? "bg-brand-blue text-white shadow-lg shadow-brand-blue/20" 
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              )}
            >
              <Plus className="w-5 h-5" />
              Adicionar ao Carrinho
            </button>
          </div>
        </div>

        {/* The Cart */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <ShoppingBag className="text-brand-blue w-6 h-6" />
            <h2 className="text-2xl font-display font-bold text-gray-800">Carrinho</h2>
          </div>

          <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
            {cart.length === 0 ? (
              <p className="text-center py-10 text-gray-400 italic text-sm">Vazio...</p>
            ) : (
              cart.map((item, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <div className="flex-1">
                    <p className="font-bold text-gray-800 text-sm leading-tight">{item.productName}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.quantity}x R$ {item.unitPrice.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-brand-blue text-sm">R$ {item.totalPrice.toFixed(2)}</span>
                    <button 
                      onClick={() => removeFromCart(index)}
                      className="p-2 text-red-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between items-center px-1">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total</span>
                <span className="text-2xl font-display font-bold text-brand-blue">R$ {cartTotal.toFixed(2)}</span>
              </div>
              
              <button
                onClick={handleFinalizeSale}
                className={cn(
                  "w-full py-5 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-all flex items-center justify-center gap-3",
                  isSuccess ? "bg-green-500 text-white shadow-green-200" : "bg-brand-yellow text-brand-blue shadow-brand-yellow/30"
                )}
              >
                {isSuccess ? (
                  <>
                    <CheckCircle2 className="w-6 h-6" />
                    Venda Registrada!
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-6 h-6" />
                    Finalizar Venda
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <History className="text-brand-blue w-6 h-6" />
              <h2 className="text-2xl font-display font-bold text-gray-800">Histórico de Vendas</h2>
            </div>
            {sales.length > 0 && (
              <button 
                onClick={onClearHistory}
                className="text-red-500 hover:text-red-700 text-xs font-bold uppercase flex items-center gap-1 transition-colors px-4 py-2 bg-red-50 hover:bg-red-100 rounded-xl"
              >
                <Trash2 className="w-4 h-4" /> Limpar Histórico
              </button>
            )}
          </div>

          <div className="space-y-4">
            {sales.length === 0 ? (
              <div className="py-20 text-center">
                <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-gray-200">
                  <ShoppingBag className="text-gray-300 w-8 h-8" />
                </div>
                <p className="text-gray-400 font-medium tracking-tight">Nenhuma venda registrada ainda.</p>
              </div>
            ) : (
              sales.map((sale) => (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={sale.id || sale.timestamp}
                  className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100 hover:border-brand-blue/20 transition-all group"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="space-y-1">
                        {sale.items?.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                             <span className="text-[10px] font-bold bg-brand-blue/10 text-brand-blue px-1.5 py-0.5 rounded leading-none">{item.quantity}x</span>
                             <span className="font-bold text-gray-800 text-sm">{item.productName}</span>
                          </div>
                        )) || (
                          <h4 className="font-bold text-gray-800 text-lg leading-tight">{(sale as any).productName}</h4>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter mt-2">
                        {new Date(sale.timestamp).toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-brand-blue font-display font-bold text-xl leading-tight">
                        R$ {sale.totalAmount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-100">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mr-1">Deduções:</span>
                    {sale.ingredientsDeducted.map((deduction, idx) => {
                      const ing = ingredients.find(i => i.id === deduction.ingredientId);
                      return (
                        <span key={idx} className="bg-white px-2 py-0.5 rounded-full text-[9px] font-bold text-gray-500 border border-gray-100">
                          -{deduction.amount.toFixed(2)}{ing?.unitType || ''} {ing?.name || 'Item'}
                        </span>
                      );
                    })}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
