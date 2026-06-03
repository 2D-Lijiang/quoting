import { useState, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Button from '../components/Button';
import Card from '../components/Card';
import Input, { Select } from '../components/Input';
import { useStore } from '../store/useStore';
import { calculateQuotation, formatPrice } from '../utils/calculator';
import { FLUTE_NAMES, DEFAULT_PROFIT_MARGINS } from '../types';
import type { FluteType, CustomerLevel, SpecialProcess, CalculationResult } from '../types';

interface QuotationParams {
  customerName: string;
  customerLevel: CustomerLevel;
  length: string;
  width: string;
  height: string;
  isInnerDiameter: boolean;
  flute: FluteType;
  surfaceGram: string;
  innerGram: string;
  coreGram: string;
  printingColors: string;
  boardPrice: string;
  wasteRate: string;
  quantity: string;
  notes: string;
}

const defaultParams: QuotationParams = {
  customerName: '',
  customerLevel: 'normal',
  length: '',
  width: '',
  height: '',
  isInnerDiameter: false,
  flute: 'AB',
  surfaceGram: '250',
  innerGram: '140',
  coreGram: '110',
  printingColors: '0',
  boardPrice: '3.50',
  wasteRate: '5',
  quantity: '1000',
  notes: '',
};

const fluteOptions = Object.entries(FLUTE_NAMES).map(([value, label]) => ({ value, label }));
const customerLevelOptions = [
  { value: 'normal', label: '普通客户 (15%利润)' },
  { value: 'regular', label: '长期客户 (10%利润)' },
  { value: 'vip', label: '大客户 (8%利润)' },
];

export default function QuotationPage() {
  const { state, addQuotation } = useStore();
  const [params, setParams] = useState<QuotationParams>(() => {
    const saved = localStorage.getItem('quotation_draft');
    return saved ? { ...defaultParams, ...JSON.parse(saved) } : defaultParams;
  });
  const [selectedTpl, setSelectedTpl] = useState(state.templates[0]?.id || '');
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [specialProcesses, setSpecialProcesses] = useState<SpecialProcess[]>([]);

  const updateParam = <K extends keyof QuotationParams>(key: K, value: QuotationParams[K]) => {
    const next = { ...params, [key]: value };
    setParams(next);
    localStorage.setItem('quotation_draft', JSON.stringify(next));
  };

  const selectedTemplate = useMemo(
    () => state.templates.find((t) => t.id === selectedTpl),
    [state.templates, selectedTpl],
  );

  const handleCalculate = () => {
    const l = parseFloat(params.length);
    const w = parseFloat(params.width);
    const h = parseFloat(params.height);
    const qty = parseInt(params.quantity);

    if (!l || !w || !h || !qty || !selectedTemplate) return;

    const margin = state.settings.defaultProfitMargins[params.customerLevel] ?? DEFAULT_PROFIT_MARGINS[params.customerLevel];

    const r = calculateQuotation({
      length: l, width: w, height: h,
      isInnerDiameter: params.isInnerDiameter,
      flute: params.flute,
      surfaceGram: parseInt(params.surfaceGram) || 0,
      innerGram: parseInt(params.innerGram) || 0,
      coreGram: parseInt(params.coreGram) || 0,
      printingColors: parseInt(params.printingColors) || 0,
      specialProcesses,
      boardPrice: parseFloat(params.boardPrice) || state.settings.defaultBoardPrice,
      wasteRate: (parseFloat(params.wasteRate) || 5) / 100,
      profitMargin: margin,
      taxRate: state.settings.defaultTaxRate,
      quantity: qty,
      template: selectedTemplate,
    });

    setResult(r);
    setShowResult(true);
  };

  const handleSaveQuotation = () => {
    if (!result || !selectedTemplate || !params.customerName.trim()) return;

    const l = parseFloat(params.length);
    const w = parseFloat(params.width);
    const h = parseFloat(params.height);
    const qty = parseInt(params.quantity);

    const record = {
      id: `q-${uuidv4().slice(0, 8)}`,
      customerName: params.customerName,
      customerLevel: params.customerLevel,
      quantity: qty,
      templateId: selectedTemplate.id,
      templateSnapshot: selectedTemplate,
      length: l, width: w, height: h,
      isInnerDiameter: params.isInnerDiameter,
      flute: params.flute,
      surfaceGram: parseInt(params.surfaceGram) || 0,
      innerGram: parseInt(params.innerGram) || 0,
      coreGram: parseInt(params.coreGram) || 0,
      printingColors: parseInt(params.printingColors) || 0,
      specialProcesses,
      boardPrice: parseFloat(params.boardPrice) || state.settings.defaultBoardPrice,
      wasteRate: (parseFloat(params.wasteRate) || 5) / 100,
      profitMargin: state.settings.defaultProfitMargins[params.customerLevel] ?? DEFAULT_PROFIT_MARGINS[params.customerLevel],
      taxRate: state.settings.defaultTaxRate,
      result,
      createdAt: new Date().toISOString(),
      boardPriceAtTime: parseFloat(params.boardPrice) || state.settings.defaultBoardPrice,
      notes: params.notes,
    };

    addQuotation(record);
    setParams(defaultParams);
    setResult(null);
    setShowResult(false);
    setSpecialProcesses([]);
    localStorage.removeItem('quotation_draft');
  };

  const addSpecialProcess = () => {
    const name = prompt('工艺名称（如：烫金）');
    if (!name) return;
    const cost = parseFloat(prompt('每平方米费用（元）') || '0');
    if (!cost) return;
    setSpecialProcesses([...specialProcesses, { name, cost }]);
  };

  const tplOptions = state.templates.map((t) => ({
    value: t.id,
    label: `${t.name} [${t.boxType}]`,
  }));

  return (
    <div className="pb-24">
      {/* 页面标题 */}
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-xl font-bold text-[#3E2723]">新建报价</h1>
        <p className="text-sm text-[#A1887F] mt-0.5">填写参数，自动核算成本与报价</p>
      </div>

      {/* 客户信息 */}
      <Card className="mx-4 mb-3 p-4">
        <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
          客户信息
        </h3>
        <div className="space-y-3">
          <Input
            label="客户名称 *"
            placeholder="输入客户名称"
            value={params.customerName}
            onChange={(e) => updateParam('customerName', e.target.value)}
          />
          <Select
            label="客户等级"
            options={customerLevelOptions}
            value={params.customerLevel}
            onChange={(e) => updateParam('customerLevel', e.target.value as CustomerLevel)}
          />
          <Input
            label="订单数量"
            type="number"
            suffix="个"
            value={params.quantity}
            onChange={(e) => updateParam('quantity', e.target.value)}
          />
        </div>
      </Card>

      {/* 模板选择 */}
      <Card className="mx-4 mb-3 p-4">
        <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
          箱型模板
        </h3>
        <Select
          options={tplOptions}
          value={selectedTpl}
          onChange={(e) => setSelectedTpl(e.target.value)}
        />
        {selectedTemplate && (
          <p className="text-xs text-[#A1887F] mt-2">
            {selectedTemplate.description}
            {selectedTemplate.type === 'custom' && (
              <span className="ml-1 px-1.5 py-0.5 rounded bg-[#FFF3E0] text-[#E65100] text-[10px]">非标</span>
            )}
          </p>
        )}
      </Card>

      {/* 纸箱尺寸 */}
      <Card className="mx-4 mb-3 p-4">
        <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
          纸箱尺寸
        </h3>
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => updateParam('isInnerDiameter', false)}
            className={`flex-1 h-8 text-xs rounded-lg font-medium transition-colors ${
              !params.isInnerDiameter ? 'bg-[#C95E3A] text-white' : 'bg-[#F0E6D8] text-[#8D6E63]'
            }`}
          >
            外径尺寸
          </button>
          <button
            onClick={() => updateParam('isInnerDiameter', true)}
            className={`flex-1 h-8 text-xs rounded-lg font-medium transition-colors ${
              params.isInnerDiameter ? 'bg-[#C95E3A] text-white' : 'bg-[#F0E6D8] text-[#8D6E63]'
            }`}
          >
            内径尺寸
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Input label="长" type="number" suffix="cm" value={params.length} onChange={(e) => updateParam('length', e.target.value)} />
          <Input label="宽" type="number" suffix="cm" value={params.width} onChange={(e) => updateParam('width', e.target.value)} />
          <Input label="高" type="number" suffix="cm" value={params.height} onChange={(e) => updateParam('height', e.target.value)} />
        </div>
        {params.isInnerDiameter && (
          <p className="text-xs text-[#E65100] mt-2">内径模式：系统将自动补偿纸板厚度（单坑+0.3cm，双坑+0.6cm）</p>
        )}
      </Card>

      {/* 楞型与用纸 */}
      <Card className="mx-4 mb-3 p-4">
        <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
          楞型与用纸
        </h3>
        <div className="space-y-3">
          <Select
            label="楞型"
            options={fluteOptions}
            value={params.flute}
            onChange={(e) => updateParam('flute', e.target.value as FluteType)}
          />
          <div className="grid grid-cols-3 gap-3">
            <Input label="面纸克重" type="number" suffix="g" value={params.surfaceGram} onChange={(e) => updateParam('surfaceGram', e.target.value)} />
            <Input label="里纸克重" type="number" suffix="g" value={params.innerGram} onChange={(e) => updateParam('innerGram', e.target.value)} />
            <Input label="芯纸克重" type="number" suffix="g" value={params.coreGram} onChange={(e) => updateParam('coreGram', e.target.value)} />
          </div>
        </div>
      </Card>

      {/* 工艺与报价 */}
      <Card className="mx-4 mb-3 p-4">
        <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
          工艺与报价参数
        </h3>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <Input label="印刷色数" type="number" suffix="色" value={params.printingColors} onChange={(e) => updateParam('printingColors', e.target.value)} />
            <Input label="纸板单价" type="number" suffix="元/㎡" value={params.boardPrice} onChange={(e) => updateParam('boardPrice', e.target.value)} />
            <Input label="损耗率 %" type="number" value={params.wasteRate} onChange={(e) => updateParam('wasteRate', e.target.value)} />
          </div>

          {/* 特殊工艺 */}
          {specialProcesses.map((sp, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <span className="text-[#8D6E63]">{sp.name}</span>
              <span className="text-[#C95E3A] font-medium">{formatPrice(sp.cost)}/㎡</span>
              <button
                className="ml-auto text-xs text-[#D32F2F]"
                onClick={() => setSpecialProcesses(specialProcesses.filter((_, j) => j !== i))}
              >
                删除
              </button>
            </div>
          ))}
          <Button variant="ghost" size="sm" onClick={addSpecialProcess}>
            + 添加特殊工艺
          </Button>

          <Input label="备注" placeholder="报价备注信息" value={params.notes} onChange={(e) => updateParam('notes', e.target.value)} />
        </div>
      </Card>

      {/* 计算按钮 */}
      <div className="px-4 mt-4">
        <Button fullWidth size="lg" onClick={handleCalculate}>
          计算报价
        </Button>
      </div>

      {/* 结果展示 */}
      {showResult && result && (
        <Card className="mx-4 mt-4 p-4 bg-gradient-to-br from-[#FFF8F0] to-[#FFF3E0]">
          <h3 className="text-base font-bold text-[#3E2723] mb-4">报价结果</h3>

          {/* 关键数字 */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-white/80 rounded-xl p-3">
              <p className="text-xs text-[#A1887F]">单个报价</p>
              <p className="text-xl font-bold text-[#C95E3A]">{formatPrice(result.unitPrice)}</p>
            </div>
            <div className="bg-white/80 rounded-xl p-3">
              <p className="text-xs text-[#A1887F]">总报价</p>
              <p className="text-xl font-bold text-[#3E2723]">{formatPrice(result.totalPrice)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-white/60 rounded-xl p-3">
              <p className="text-xs text-[#A1887F]">用料面积</p>
              <p className="text-sm font-semibold">{result.area} ㎡</p>
            </div>
            <div className="bg-white/60 rounded-xl p-3">
              <p className="text-xs text-[#A1887F]">估算重量</p>
              <p className="text-sm font-semibold">{result.materialWeight} kg</p>
            </div>
          </div>

          {/* 成本拆解 */}
          <h4 className="text-sm font-semibold text-[#5D4037] mb-2">成本拆解</h4>
          <div className="space-y-1.5">
            {[
              { label: '纸料成本', value: result.costBreakdown.materialCost, color: '#C95E3A' },
              { label: '损耗成本', value: result.costBreakdown.wasteCost, color: '#E07B3C' },
              { label: '工艺成本', value: result.costBreakdown.processCost, color: '#F4A460' },
              { label: '利润', value: result.costBreakdown.profit, color: '#4CAF50' },
              { label: '税费', value: result.costBreakdown.tax, color: '#2196F3' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.label}
                </span>
                <span className="font-medium">{formatPrice(item.value)}</span>
              </div>
            ))}
          </div>

          {/* 公式 */}
          <p className="text-xs text-[#A1887F] mt-3 italic">{result.formula}</p>

          {/* 操作按钮 */}
          <div className="flex gap-2 mt-4">
            <Button variant="ghost" size="sm" className="flex-1" onClick={() => setShowResult(false)}>
              重新计算
            </Button>
            <Button size="sm" className="flex-1" onClick={handleSaveQuotation} disabled={!params.customerName.trim()}>
              保存报价
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}