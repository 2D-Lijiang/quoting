import { useState } from 'react';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { useStore } from '../store/useStore';

export default function SettingsPage() {
  const { state, updateSettings } = useStore();
  const [boardPrice, setBoardPrice] = useState(String(state.settings.defaultBoardPrice));
  const [wasteRate, setWasteRate] = useState(String(state.settings.defaultWasteRate * 100));
  const [taxRate, setTaxRate] = useState(String(state.settings.defaultTaxRate * 100));
  const [profitNormal, setProfitNormal] = useState(String(state.settings.defaultProfitMargins.normal * 100));
  const [profitRegular, setProfitRegular] = useState(String(state.settings.defaultProfitMargins.regular * 100));
  const [profitVip, setProfitVip] = useState(String(state.settings.defaultProfitMargins.vip * 100));
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateSettings({
      defaultBoardPrice: parseFloat(boardPrice) || 3.5,
      defaultWasteRate: (parseFloat(wasteRate) || 5) / 100,
      defaultTaxRate: (parseFloat(taxRate) || 13) / 100,
      defaultProfitMargins: {
        normal: (parseFloat(profitNormal) || 15) / 100,
        regular: (parseFloat(profitRegular) || 10) / 100,
        vip: (parseFloat(profitVip) || 8) / 100,
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state.quotations, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `纸箱报价备份_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearData = () => {
    if (confirm('确定要清除所有数据吗？此操作不可恢复！')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="pb-24">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-xl font-bold text-[#3E2723]">系统设置</h1>
        <p className="text-sm text-[#A1887F] mt-0.5">配置默认参数与数据管理</p>
      </div>

      <Card className="mx-4 mb-3 p-4">
        <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
          默认商业参数
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <Input label="纸板单价" type="number" suffix="元/㎡" value={boardPrice} onChange={(e) => setBoardPrice(e.target.value)} />
          <Input label="损耗率 %" type="number" value={wasteRate} onChange={(e) => setWasteRate(e.target.value)} />
          <Input label="税率 %" type="number" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
        </div>
      </Card>

      <Card className="mx-4 mb-3 p-4">
        <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
          客户等级利润率
        </h3>
        <div className="space-y-3">
          <Input label="普通客户" type="number" suffix="%" value={profitNormal} onChange={(e) => setProfitNormal(e.target.value)} />
          <Input label="长期客户" type="number" suffix="%" value={profitRegular} onChange={(e) => setProfitRegular(e.target.value)} />
          <Input label="大客户" type="number" suffix="%" value={profitVip} onChange={(e) => setProfitVip(e.target.value)} />
        </div>
      </Card>

      <Card className="mx-4 mb-3 p-4">
        <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
          数据管理
        </h3>
        <div className="space-y-2">
          <Button variant="secondary" fullWidth size="sm" onClick={handleExport}>
            导出报价数据 (JSON)
          </Button>
          <Button variant="danger" fullWidth size="sm" onClick={handleClearData}>
            清除所有数据
          </Button>
        </div>
      </Card>

      <div className="px-4 mt-4">
        <Button fullWidth size="lg" onClick={handleSave}>
          {saved ? '✓ 已保存' : '保存设置'}
        </Button>
      </div>
    </div>
  );
}