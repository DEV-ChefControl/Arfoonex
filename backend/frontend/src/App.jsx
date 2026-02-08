import { useState, useEffect } from 'react';
import { dbService } from './db/indexedDB';
import { ThemeProvider, useTheme } from './components/ThemeProvider';
import Sidebar from './components/Sidebar';
import AIAssistant from './components/AIAssistant';
import Dashboard from './pages/Dashboard';
import DashboardBackend from './pages/DashboardBackend';
import Estoque from './pages/Estoque';
import Caixa from './pages/Caixa';
import Cozinha from './pages/Cozinha';
import Administracao from './pages/Administracao';
import Fornada from './pages/Fornada';
import ComputadoresOnline from './pages/ComputadoresOnline';
import TVCozinha from './pages/TVCozinha';
import Produtos from './pages/Produtos';
import Garcon from './pages/Garcon';
import MaquininhaGarcon from './pages/MaquininhaGarcon';
import Integracoes from './pages/Integracoes';
import Fornecedores from './pages/Fornecedores';

function AppContent() {
  const { theme } = useTheme();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    dbService.init().then(() => {
      setDbReady(true);
      initializeDefaultData();
    });
  }, []);

  const initializeDefaultData = async () => {
    const categorias = await dbService.getAll('categorias');
    if (categorias.length === 0) {
      await dbService.add('categorias', { nome: 'Pães' });
      await dbService.add('categorias', { nome: 'Bolos' });
      await dbService.add('categorias', { nome: 'Bebidas' });
      await dbService.add('categorias', { nome: 'Lanches' });
      await dbService.add('categorias', { nome: 'Ingredientes' });
    }
  };

  const renderPage = () => {
    if (!dbReady) {
      return (
        <div className="flex items-center justify-center h-screen" style={{ backgroundColor: theme.background }}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: theme.colors.primary[500] }}></div>
            <p style={{ color: theme.text }}>Carregando sistema...</p>
          </div>
        </div>
      );
    }

    switch (currentPage) {
      case 'dashboard':
        return <Dashboard setCurrentPage={setCurrentPage} />;
      case 'dashboard_backend':
        return <DashboardBackend />;
      case 'estoque':
        return <Estoque />;
      case 'caixa':
        return <Caixa />;
      case 'cozinha':
        return <Cozinha />;
      case 'administracao':
        return <Administracao />;
      case 'fornada':
        return <Fornada />;
      case 'computadores_online':
        return <ComputadoresOnline />;
      case 'tv_cozinha':
        return <TVCozinha />;
      case 'produtos':
        return <Produtos />;
      case 'garcon':
        return <Garcon />;
      case 'maquininha_garcon':
        return <MaquininhaGarcon />;
      case 'integracoes':
        return <Integracoes />;
      case 'fornecedores':
        return <Fornecedores />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="flex h-screen" style={{ backgroundColor: theme.background }}>
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 overflow-auto">
        {renderPage()}
      </main>
      <AIAssistant />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
