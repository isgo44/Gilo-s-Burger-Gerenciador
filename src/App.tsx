/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PackageSearch, 
  PlusCircle, 
  Calculator, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  History,
  DollarSign,
  ShoppingBag,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { auth, logOut } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { storageService } from './services/storageService';
import { Ingredient, FinishedProduct, Sale } from './types';
import { cn } from './lib/utils';

// Subcomponents
import IngredientManager from './components/IngredientManager';
import StockManager from './components/StockManager';
import PricingManager from './components/PricingManager';
import PriceWatcher from './components/PriceWatcher';
import SalesManager from './components/SalesManager';
import Login from './components/Login';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'estoque' | 'cadastro' | 'precificacao' | 'precos' | 'vendas'>('cadastro');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [products, setProducts] = useState<FinishedProduct[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = "Gilo's Burger Manager";
  }, []);

  const loadUserData = useCallback(async (userId: string) => {
    setIsLoading(true);
    try {
      const [loadedIngredients, loadedProducts, loadedSales] = await Promise.all([
        storageService.getIngredients(userId),
        storageService.getProducts(userId),
        storageService.getSales(userId)
      ]);
      setIngredients(loadedIngredients);
      setProducts(loadedProducts);
      setSales(loadedSales);
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        loadUserData(currentUser.uid);
      } else {
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, [loadUserData]);

  const handleUpdateIngredients = useCallback(async (newIngredients: Ingredient[]) => {
    if (!user) return;
    setIngredients(newIngredients);
    await storageService.saveIngredients(user.uid, newIngredients);
  }, [user]);

  const handleUpdateProducts = useCallback(async (newProducts: FinishedProduct[]) => {
    if (!user) return;
    setProducts(newProducts);
    await storageService.saveProducts(user.uid, newProducts);
  }, [user]);

  const handleRecordSale = useCallback(async (newSale: Sale, updatedIngredients: Ingredient[]) => {
    if (!user) return;
    setSales(prev => [newSale, ...prev]);
    setIngredients(updatedIngredients);
    
    await Promise.all([
      storageService.saveSale(user.uid, newSale),
      storageService.saveIngredients(user.uid, updatedIngredients)
    ]);
  }, [user]);

  const handleClearSales = useCallback(async () => {
    if (!user) return;
    try {
      if (confirm('Tem certeza que deseja limpar todo o histórico de vendas?')) {
        setIsLoading(true);
        await storageService.deleteSales(user.uid);
        setSales([]);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error clearing sales:", error);
      setIsLoading(false);
    }
  }, [user]);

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

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen font-sans flex flex-col bg-[#FDFCF9]">
      {/* Header */}
      <header className="bg-brand-blue text-white pt-6 pb-4 px-4 md:px-8 shadow-xl relative overflow-hidden">
        {/* Abstract Background Element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto space-y-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-blue/20 border-2 border-brand-yellow overflow-hidden">
                 <img 
                   src="/logo.png" 
                   alt="Gilo's Burger Logo" 
                   className="w-full h-full object-cover scale-105"
                   onError={(e) => {
                     (e.target as HTMLImageElement).style.display = 'none';
                     const parent = (e.target as HTMLElement).parentElement;
                     if (parent) {
                       parent.innerHTML = '<div class="text-brand-blue flex flex-col items-center justify-center h-full"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-8 h-8"><path d="M11 17a1 1 0 0 1 2 0c.5 0 1 .5 1 1s-.5 1-1 1-1-.5-1-1 .5-1 1-1z"/><path d="M15 17a1 1 0 0 1 2 0c.5 0 1 .5 1 1s-.5 1-1 1-1-.5-1-1 .5-1 1-1z"/><path d="M7 17a1 1 0 0 1 2 0c.5 0 1 .5 1 1s-.5 1-1 1-1-.5-1-1 .5-1 1-1z"/><path d="M9 17a1 1 0 0 1 2 0c.5 0 1 .5 1 1s-.5 1-1 1-1-.5-1-1 .5-1 1-1z"/><circle cx="12" cy="13" r="8"/><path d="M5 10a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/><path d="M4 14a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1"/></svg></div>';
                     }
                   }}
                 />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tighter leading-none">Gilo's Burger</h1>
                <p className="text-brand-yellow font-bold text-[10px] md:text-xs uppercase tracking-[0.3em] mt-1">Gerenciador de operações</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
               <div className="flex items-center gap-3 bg-white/10 py-2 px-4 rounded-full border border-white/10 backdrop-blur-md">
                 {user.photoURL ? (
                   <img src={user.photoURL} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-white/20" referrerPolicy="no-referrer" />
                 ) : (
                   <UserIcon className="w-5 h-5 text-brand-yellow" />
                 )}
                 <span className="text-sm font-bold hidden sm:inline">{user.displayName}</span>
                 <button 
                   onClick={logOut}
                   className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white"
                   title="Sair"
                 >
                   <LogOut className="w-4 h-4" />
                 </button>
               </div>
            </div>
          </div>
          
          <nav className="flex bg-white/5 p-1.5 rounded-2xl backdrop-blur-lg border border-white/5 overflow-x-auto scrollbar-hide">
            {[
              { id: 'cadastro', label: 'Cadastro', icon: PlusCircle },
              { id: 'estoque', label: 'Estoque', icon: History },
              { id: 'precificacao', label: 'Formulação', icon: Calculator },
              { id: 'precos', label: 'Monitor', icon: DollarSign },
              { id: 'vendas', label: 'Vendas', icon: ShoppingBag }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all duration-500 text-sm font-bold whitespace-nowrap",
                  activeTab === tab.id 
                    ? "bg-brand-yellow text-brand-blue shadow-lg shadow-brand-yellow/20 translate-y-[-1px]" 
                    : "text-white/60 hover:text-white hover:bg-white/5"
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
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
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
              transition={{ duration: 0.3 }}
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
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <PricingManager 
                ingredients={ingredients} 
                products={products}
                onUpdate={handleUpdateProducts} 
              />
            </motion.div>
          )}

          {activeTab === 'precos' && (
            <motion.div
              key="precos"
              initial={{ opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: 0.3 }}
            >
              <PriceWatcher 
                ingredients={ingredients}
                onUpdate={handleUpdateIngredients}
              />
            </motion.div>
          )}

          {activeTab === 'vendas' && (
            <motion.div
              key="vendas"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <SalesManager 
                ingredients={ingredients}
                products={products}
                sales={sales}
                onSale={handleRecordSale}
                onClearHistory={handleClearSales}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-8 px-4 text-center text-gray-300 text-xs font-bold uppercase tracking-widest">
        <p>© 2026 Gilo's Burger Hub</p>
      </footer>
    </div>
  );
}
