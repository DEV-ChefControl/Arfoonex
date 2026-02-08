import { useState } from 'react';
import { Home, ShoppingCart, Package, Utensils, Users, Settings, Monitor, ShoppingBag, UserCheck, Flame, Tablet, Palette, Truck, Building2, Database } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import ThemeSwitcher from './ThemeSwitcher';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'dashboard_backend', label: 'Dashboard Backend', icon: Database },
  { id: 'administracao', label: 'Administração', icon: Settings },
  { id: 'estoque', label: 'Estoque', icon: Package },
  { id: 'produtos', label: 'Produtos', icon: ShoppingBag },
  { id: 'caixa', label: 'Caixa', icon: ShoppingCart },
  { id: 'cozinha', label: 'Cozinha', icon: Utensils },
  { id: 'fornada', label: 'Fornada', icon: Flame },
  { id: 'computadores_online', label: 'Computadores Online', icon: Monitor },
  { id: 'garcon', label: 'Garçon', icon: UserCheck },
  { id: 'maquininha_garcon', label: 'Maquininha', icon: Tablet },
  { id: 'integracoes', label: 'Integrações', icon: Truck },
  { id: 'fornecedores', label: 'Fornecedores', icon: Building2 },
];

function Sidebar({ currentPage, setCurrentPage }) {
  const { theme } = useTheme();
  const [showThemeSwitcher, setShowThemeSwitcher] = useState(false);

  return (
    <aside 
      className="w-64 shadow-lg flex flex-col h-screen"
      style={{ backgroundColor: theme.sidebar }}
    >
      <div className="p-6 border-b flex-shrink-0" style={{ borderColor: theme.colors.primary[200] }}>
        <h1 className="text-2xl font-bold" style={{ color: theme.colors.primary[500] }}>i-organize</h1>
        <p className="text-sm mt-1" style={{ color: theme.sidebarText, opacity: 0.7 }}>Sistema de Gestão</p>
        <p className="text-xs mt-2" style={{ color: theme.sidebarText, opacity: 0.5 }}>Liderança: Dono do Estabelecimento</p>
      </div>
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setCurrentPage(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? ''
                      : ''
                  }`}
                  style={{
                    backgroundColor: isActive ? theme.colors.primary[500] : 'transparent',
                    color: isActive ? '#ffffff' : theme.sidebarText,
                  }}
                >
                  <Icon size={20} />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-4 border-t flex-shrink-0" style={{ borderColor: theme.colors.primary[200] }}>
        <button
          onClick={() => setShowThemeSwitcher(!showThemeSwitcher)}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors"
          style={{
            backgroundColor: showThemeSwitcher ? theme.colors.primary[500] : 'transparent',
            color: showThemeSwitcher ? '#ffffff' : theme.sidebarText,
          }}
        >
          <Palette size={20} />
          Temas
        </button>
        {showThemeSwitcher && (
          <div className="mt-3">
            <ThemeSwitcher />
          </div>
        )}
        <p className="text-xs mt-3 text-center" style={{ color: theme.sidebarText, opacity: 0.5 }}>
          v1.0.0 - Offline Mode
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
