import { useTheme } from './ThemeProvider';

const ThemeSwitcher = () => {
  const { currentTheme, setTheme, themes } = useTheme();

  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold mb-3" style={{ color: themes[currentTheme].text }}>
        Escolha o Tema
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(themes).map(([key, theme]) => (
          <button
            key={key}
            onClick={() => setTheme(key)}
            className={`
              p-3 rounded-lg text-left transition-all duration-200
              ${currentTheme === key 
                ? 'ring-2 ring-offset-2 transform scale-105' 
                : 'opacity-80 hover:opacity-100 hover:scale-102'
              }
            `}
            style={{
              backgroundColor: theme.surface,
              color: theme.text,
              borderColor: theme.colors.primary[500],
              borderWidth: currentTheme === key ? '2px' : '1px'
            }}
            title={theme.description}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-full"
                style={{ backgroundColor: theme.colors.primary[500] }}
              />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-xs truncate">{theme.name}</div>
                <div className="text-[10px] opacity-70 truncate">{theme.description}</div>
              </div>
              {currentTheme === key && (
                <div className="text-xs">✓</div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThemeSwitcher;
