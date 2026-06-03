import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import Button from '../components/Button';
import Card from '../components/Card';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/calculator';
import { FLUTE_NAMES } from '../types';
import type { QuotationRecord, FluteType } from '../types';

export default function HistoryPage() {
  const { state, deleteQuotation } = useStore();
  const [filterFlute, setFilterFlute] = useState<FluteType | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterDays, setFilterDays] = useState<number | null>(null);

  const filtered = useMemo(() => {
    let list = state.quotations;
    if (filterFlute !== 'all') {
      list = list.filter((q) => q.flute === filterFlute);
    }
    if (search) {
      const s = search.toLowerCase();
      list = list.filter((q) => q.customerName.toLowerCase().includes(s));
    }
    if (filterDays) {
      const cutoff = Date.now() - filterDays * 86400000;
      list = list.filter((q) => new Date(q.createdAt).getTime() > cutoff);
    }
    return list;
  }, [state.quotations, filterFlute, search, filterDays]);

  const selected = selectedId ? state.quotations.find((q) => q.id === selectedId) : null;

  // 统计
  const stats = useMemo(() => {
    const total = state.quotations;
    return {
      count: total.length,
      amount: total.reduce((s, q) => s + q.result.totalPrice, 0),
      avg: total.length ? total.reduce((s, q) => s + q.result.unitPrice, 0) / total.length : 0,
    };
  }, [state.quotations]);

  const handleCopyQuotation = (record: QuotationRecord) => {
    // 将选中报价的参数复制到报价草稿
    const draft = {
      length: String(record.length),
      width: String(record.width),
      height: String(record.height),
      isInnerDiameter: record.isInnerDiameter,
      flute: record.flute,
      surfaceGram: String(record.surfaceGram),
      innerGram: String(record.innerGram),
      coreGram: String(record.coreGram),
      printingColors: String(record.printingColors),
      boardPrice: String(record.boardPrice),
      wasteRate: String(Math.round(record.wasteRate * 100)),
      quantity: String(record.quantity),
      customerName: record.customerName,
      customerLevel: record.customerLevel,
    };
    localStorage.setItem('quotation_draft', JSON.stringify(draft));
    alert('已复制参数到报价草稿');
  };

  const fluteOptions = [
    { value: 'all', label: '全部楞型' },
    ...Object.entries(FLUTE_NAMES).map(([v, l]) => ({ value: v, label: l })),
  ];

  // 详情弹窗
  if (selected) {
    return (
      <div className="pb-24">
        <div className="px-4 pt-4 pb-2 flex items-center gap-3">
          <button onClick={() => setSelectedId(null)} className="text-[#8D6E63] text-lg">
            ←
          </button>
          <div>
            <h1 className="text-lg font-bold text-[#3E2723]">报价详情</h1>
            <p className="text-xs text-[#A1887F]">{format(new Date(selected.createdAt), 'yyyy-MM-dd HH:mm:ss')}</p>
          </div>
        </div>

        <Card className="mx-4 mb-3 p-4">
          <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
            客户信息
          </h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-[#A1887F]">客户名称</p>
              <p className="font-medium">{selected.customerName}</p>
            </div>
            <div>
              <p className="text-xs text-[#A1887F]">客户等级</p>
              <p className="font-medium">
                {selected.customerLevel === 'normal' ? '普通' : selected.customerLevel === 'regular' ? '长期' : '大客户'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A1887F]">订单数量</p>
              <p className="font-medium">{selected.quantity.toLocaleString()} 个</p>
            </div>
            <div>
              <p className="text-xs text-[#A1887F]">纸板单价</p>
              <p className="font-medium">{formatPrice(selected.boardPriceAtTime)}/㎡</p>
            </div>
          </div>
        </Card>

        <Card className="mx-4 mb-3 p-4">
          <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
            纸箱参数
          </h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-[#A1887F]">尺寸</p>
              <p className="font-medium">{selected.length}×{selected.width}×{selected.height} cm</p>
            </div>
            <div>
              <p className="text-xs text-[#A1887F]">尺寸模式</p>
              <p className="font-medium">{selected.isInnerDiameter ? '内径' : '外径'}</p>
            </div>
            <div>
              <p className="text-xs text-[#A1887F]">楞型</p>
              <p className="font-medium">{FLUTE_NAMES[selected.flute]}</p>
            </div>
            <div>
              <p className="text-xs text-[#A1887F]">模板</p>
              <p className="font-medium">{selected.templateSnapshot.name}</p>
            </div>
            <div>
              <p className="text-xs text-[#A1887F]">用纸</p>
              <p className="font-medium">面{selected.surfaceGram}g / 里{selected.innerGram}g / 芯{selected.coreGram}g</p>
            </div>
            <div>
              <p className="text-xs text-[#A1887F]">印刷</p>
              <p className="font-medium">{selected.printingColors}色</p>
            </div>
          </div>
        </Card>

        <Card className="mx-4 mb-3 p-4 bg-gradient-to-br from-[#FFF8F0] to-[#FFF3E0]">
          <h3 className="text-sm font-semibold text-[#5D4037] mb-3 flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-[#C95E3A]" />
            报价结果
          </h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-white/80 rounded-xl p-3">
              <p className="text-xs text-[#A1887F]">单箱报价</p>
              <p className="text-lg font-bold text-[#C95E3A]">{formatPrice(selected.result.unitPrice)}</p>
            </div>
            <div className="bg-white/80 rounded-xl p-3">
              <p className="text-xs text-[#A1887F]">总报价</p>
              <p className="text-lg font-bold text-[#3E2723]">{formatPrice(selected.result.totalPrice)}</p>
            </div>
          </div>

          <h4 className="text-sm font-semibold text-[#5D4037] mb-2">成本拆解</h4>
          {[
            { label: '纸料成本', value: selected.result.costBreakdown.materialCost },
            { label: '损耗成本', value: selected.result.costBreakdown.wasteCost },
            { label: '工艺成本', value: selected.result.costBreakdown.processCost },
            { label: '利润', value: selected.result.costBreakdown.profit },
            { label: '税费', value: selected.result.costBreakdown.tax },
          ].map((item) => (
            <div key={item.label} className="flex justify-between text-sm py-1">
              <span className="text-[#8D6E63]">{item.label}</span>
              <span className="font-medium">{formatPrice(item.value)}</span>
            </div>
          ))}
        </Card>

        <div className="px-4 flex gap-2">
          <Button variant="ghost" className="flex-1" onClick={() => setSelectedId(null)}>返回</Button>
          <Button variant="secondary" className="flex-1" onClick={() => handleCopyQuotation(selected)}>复用参数</Button>
          <Button variant="danger" size="sm" onClick={() => { deleteQuotation(selected.id); setSelectedId(null); }}>删除</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-xl font-bold text-[#3E2723]">历史记录</h1>
        <p className="text-sm text-[#A1887F] mt-0.5">管理所有报价记录</p>
      </div>

      {/* 统计数据 */}
      {stats.count > 0 && (
        <div className="px-4 mb-3">
          <div className="flex gap-2">
            <div className="flex-1 text-center rounded-xl bg-[#FBF7F2] border border-[#F0E6D8] p-2.5">
              <p className="text-xl font-bold text-[#C95E3A]">{stats.count}</p>
              <p className="text-[10px] text-[#A1887F]">报价次数</p>
            </div>
            <div className="flex-1 text-center rounded-xl bg-[#FBF7F2] border border-[#F0E6D8] p-2.5">
              <p className="text-xl font-bold text-[#3E2723]">{formatPrice(stats.amount)}</p>
              <p className="text-[10px] text-[#A1887F]">总金额</p>
            </div>
            <div className="flex-1 text-center rounded-xl bg-[#FBF7F2] border border-[#F0E6D8] p-2.5">
              <p className="text-xl font-bold text-[#8D6E63]">{formatPrice(stats.avg)}</p>
              <p className="text-[10px] text-[#A1887F]">平均单价</p>
            </div>
          </div>
        </div>
      )}

      {/* 筛选 */}
      <div className="px-4 mb-3 flex gap-2">
        <input
          placeholder="搜索客户名称..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 h-9 px-3 text-sm rounded-xl bg-[#FBF7F2] border border-[#E0D5CB] outline-none focus:border-[#C95E3A] placeholder:text-[#BCAAA4]"
        />
        <select
          value={filterFlute}
          onChange={(e) => setFilterFlute(e.target.value as FluteType | 'all')}
          className="h-9 px-2 text-xs rounded-xl bg-[#FBF7F2] border border-[#E0D5CB] outline-none text-[#5D4037]"
        >
          {fluteOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* 时间快捷筛选 */}
      <div className="px-4 mb-3 flex gap-2">
        {[
          { days: null, label: '全部' },
          { days: 7, label: '近7天' },
          { days: 30, label: '近30天' },
          { days: 90, label: '近3个月' },
        ].map((opt) => (
          <button
            key={String(opt.days)}
            onClick={() => setFilterDays(opt.days)}
            className={`px-3 py-1.5 text-xs rounded-full font-medium transition-colors ${
              filterDays === opt.days ? 'bg-[#C95E3A] text-white' : 'bg-[#F0E6D8] text-[#8D6E63]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* 列表 */}
      {filtered.length === 0 ? (
        <div className="px-4 pt-16 text-center">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-[#A1887F] text-sm">暂无记录</p>
        </div>
      ) : (
        <div className="px-4 space-y-2">
          {filtered.map((q) => (
            <Card key={q.id} className="p-4" onClick={() => setSelectedId(q.id)}>
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-[#3E2723] truncate">{q.customerName}</h4>
                    {q.templateSnapshot.type === 'custom' && (
                      <span className="text-[10px] px-1 py-0.5 rounded bg-[#FFF3E0] text-[#E65100]">非标</span>
                    )}
                  </div>
                  <p className="text-xs text-[#A1887F] mt-0.5">
                    {q.length}×{q.width}×{q.height}cm · {FLUTE_NAMES[q.flute]} · {q.quantity}个
                  </p>
                  <p className="text-[10px] text-[#BCAAA4] mt-0.5">
                    {format(new Date(q.createdAt), 'MM/dd HH:mm')} · {q.templateSnapshot.name}
                  </p>
                </div>
                <div className="text-right ml-2 shrink-0">
                  <p className="text-base font-bold text-[#C95E3A]">{formatPrice(q.result.unitPrice)}</p>
                  <p className="text-[10px] text-[#A1887F]">/个</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}