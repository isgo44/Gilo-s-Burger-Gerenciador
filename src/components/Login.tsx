import { useState } from 'react';
import { motion } from 'motion/react';
import { PackageSearch, LogIn, AlertCircle, Loader2 } from 'lucide-react';
import { signIn } from '../lib/firebase';

export default function Login() {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      await signIn();
    } catch (err: any) {
      console.error("Login error:", err);
      if (err?.code === 'auth/popup-blocked') {
        setError('O navegador bloqueou a janela de login. Por favor, permita popups para este site.');
      } else if (err?.code === 'auth/unauthorized-domain') {
        setError('Este domínio não está autorizado no Firebase. Por favor, adicione-o nas configurações do Firebase Console.');
      } else {
        setError('Ocorreu um erro ao tentar entrar. Tente novamente.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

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

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm text-left">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={isLoggingIn}
          className="w-full bg-brand-yellow text-brand-blue font-bold py-5 px-8 rounded-2xl flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-brand-yellow/30 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoggingIn ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <LogIn className="w-6 h-6" />
          )}
          <span>{isLoggingIn ? 'Conectando...' : 'Entrar com Google'}</span>
        </button>

        <p className="mt-8 text-gray-400 text-xs text-center px-4 leading-relaxed">
          Para garantir o acesso, certifique-se de que o domínio está autorizado no Firebase Console.
        </p>
      </motion.div>
    </div>
  );
}
