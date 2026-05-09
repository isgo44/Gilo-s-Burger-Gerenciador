import { motion } from 'motion/react';
import { PackageSearch, LogIn } from 'lucide-react';
import { signIn } from '../lib/firebase';

export default function Login() {
  return (
    <div className="min-h-screen bg-brand-cream flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] p-12 shadow-2xl shadow-brand-blue/10 border border-brand-yellow/20 text-center"
      >
        <div className="w-24 h-24 bg-brand-blue rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-brand-blue/20">
          <PackageSearch className="w-12 h-12 text-brand-yellow" />
        </div>
        
        <h1 className="text-4xl font-display font-bold text-brand-blue tracking-tighter mb-2">
          Gilo's Burger
        </h1>
        <p className="text-gray-400 font-medium mb-12 uppercase tracking-widest text-xs">
          Gerenciador de Operações
        </p>

        <button
          onClick={signIn}
          className="w-full bg-brand-yellow text-brand-blue font-bold py-5 px-8 rounded-2xl flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-brand-yellow/30"
        >
          <LogIn className="w-6 h-6" />
          <span>Entrar com Google</span>
        </button>

        <p className="mt-8 text-gray-400 text-xs">
          Seus dados salvos com segurança na nuvem.
        </p>
      </motion.div>
    </div>
  );
}
