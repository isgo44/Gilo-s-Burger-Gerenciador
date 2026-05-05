/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PackageSearch, 
  PlusCircle, 
  Calculator, 
  Home, 
  Trash2, 
  Edit2, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  X,
  History
} from 'lucide-react';
import { storageService } from './services/storageService';
import { Ingredient, FinishedProduct, UnitType, IngredientStatus } from './types';
import { cn } from './lib/utils';

// Subcomponents
import IngredientManager from './components/IngredientManager';
import StockManager from './components/StockManager';
import PricingManager from './components/PricingManager';

export default function App() {
  const [activeTab, setActiveTab] = useState<'estoque' | 'cadastro' | 'precificacao'>('cadastro');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [products, setProducts] = useState<FinishedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [loadedIngredients, loadedProducts] = await Promise.all([
          storageService.getIngredients(),
          storageService.getProducts()
        ]);
        setIngredients(loadedIngredients);
        setProducts(loadedProducts);
      } catch (error) {
        console.error("Failed to load data", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleUpdateIngredients = async (newIngredients: Ingredient[]) => {
    setIngredients(newIngredients);
    await storageService.saveIngredients(newIngredients);
  };

  const handleUpdateProducts = async (newProducts: FinishedProduct[]) => {
    setProducts(newProducts);
    await storageService.saveProducts(newProducts);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-cream">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-brand-blue border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans flex flex-col">
      {/* Header */}
      <header className="bg-brand-blue text-white py-6 px-4 md:px-8 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-brand-yellow p-2 rounded-xl shadow-inner">
               <PackageSearch className="text-brand-blue w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight text-white">Gilo's Burger</h1>
              <p className="text-brand-yellow/80 text-sm font-medium uppercase tracking-widest">Gerenciador de Operações</p>
            </div>
          </div>
          
          <nav className="flex bg-blue-900/40 p-1 rounded-2xl">
            {[
              { id: 'cadastro', label: 'Cadastro', icon: PlusCircle },
              { id: 'estoque', label: 'Estoque', icon: History },
              { id: 'precificacao', label: 'Precificação', icon: Calculator }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 text-sm font-semibold",
                  activeTab === tab.id 
                    ? "bg-brand-yellow text-brand-blue shadow-md scale-105" 
                    : "text-blue-100/70 hover:text-white"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8">
        <AnimatePresence mode="wait">
          {activeTab === 'cadastro' && (
            <motion.div
              key="cadastro"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <IngredientManager 
                ingredients={ingredients} 
                onUpdate={handleUpdateIngredients} 
              />
            </motion.div>
          )}

          {activeTab === 'estoque' && (
            <motion.div
              key="estoque"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <StockManager 
                ingredients={ingredients} 
                onUpdate={handleUpdateIngredients} 
              />
            </motion.div>
          )}

          {activeTab === 'precificacao' && (
            <motion.div
              key="precificacao"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <PricingManager 
                ingredients={ingredients} 
                products={products}
                onUpdate={handleUpdateProducts} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-6 px-4 text-center text-gray-400 text-sm">
        <p>© 2026 Gilo's Burger - Todos os direitos reservados</p>
      </footer>
    </div>
  );
}
