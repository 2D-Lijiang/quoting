import { useState } from 'react';
import { StoreProvider } from './store/useStore';
import QuotationPage from './pages/QuotationPage';
import TemplatePage from './pages/TemplatePage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';

type Tab = 'quotation' | 'template' | 'history' | 'settings';

const tabs: { key: Tab; label: string; icon: string; activeIcon: string }[] = [
  { key: 'quotation', label: '报价', icon: '💰', activeIcon: '💰' },
  { key: 'template', label: '模板', icon: '📦', activeIcon: '📦' },
  { key: 'history', label: '历史', icon: '📋', activeIcon: '📋' },
  { key: 'settings', label: '设置', icon: '⚙️', activeIcon: '⚙️' },
];

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('quotation');

  return (
    <div className="min-h-screen bg-[#FBF7F2] max-w-lg mx-auto relative">
      {/* 主内容区 */}
      <div className="min-h-screen">
        {activeTab === 'quotation' && <QuotationPage />}
        {activeTab === 'template' && <TemplatePage />}
        {activeTab === 'history' && <HistoryPage />}
        {activeTab === 'settings' && <SettingsPage />}
      </div>

      {/* 底部导航 */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white/95 backdrop-blur-sm border-t border-[#F0E6D8] safe-area-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
                  isActive ? 'text-[#C95E3A]' : 'text-[#BCAAA4]'
                }`}
              >
                <span className="text-xl">{tab.icon}</span>
                <span className="text-[10px] font-medium">{tab.label}</span>
                {isActive && (
                  <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#C95E3A]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}