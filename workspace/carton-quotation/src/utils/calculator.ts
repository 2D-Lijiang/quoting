import type { CartonTemplate, CalculationResult, FluteType, SpecialProcess } from '../types';

// 印刷阶梯价
const PRINTING_PRICE_TIERS = [0.10, 0.18, 0.25, 0.30];

// 内径补偿（mm转cm）
const INNER_COMPENSATION: Record<string, number> = {
  'single': 0.3,
  'double': 0.6,
  'triple': 0.9,
};

function getFluteLayers(flute: FluteType): 'single' | 'double' | 'triple' {
  if (['AB', 'BC'].includes(flute)) return 'double';
  return 'single';
}

// 执行自定义公式计算
function evaluateFormula(expression: string, values: Record<string, number>): number {
  try {
    const keys = Object.keys(values);
    const vals = Object.values(values);
    const fn = new Function(...keys, `return ${expression};`);
    return fn(...vals);
  } catch {
    return 0;
  }
}

// 构建标准公式表达式
function buildStandardFormula(template: CartonTemplate): string {
  const mx = template.jointMarginX ?? 5;
  const my = template.jointMarginY ?? 3;

  switch (template.formula) {
    case 'airplane_box':
      return `(L + 4*H + ${7}) × (2*W + 3*H + ${5}) / 10000`;
    case 'heaven_earth_box':
      return `(2*H + W + 2.54) × (2*H + L + 2.54) × 2 × 0.155 / 1000`;
    case 'inner_box':
      return `(L + W + ${8}) × (W + H + ${6}) / 10000`;
    case 'outer_box':
    default:
      return `(L + W + ${mx}) × (W + 2*H + ${my}) / 10000`;
  }
}

// 计算外箱面积
function calculateOuterBoxArea(L: number, W: number, H: number, mx: number, my: number): number {
  return (L + W + mx) * (W + H * 2 + my) / 10000;
}

// 计算内盒面积
function calculateInnerBoxArea(L: number, W: number, H: number): number {
  return (L + W + 8) * (W + H + 6) / 10000;
}

// 计算飞机盒面积
function calculateAirplaneBoxArea(L: number, W: number, H: number): number {
  return (L + 4 * H + 7) * (2 * W + 3 * H + 5) / 10000;
}

// 计算天地盒面积
function calculateHeavenEarthBoxArea(L: number, W: number, H: number): number {
  return (2 * H + W + 2.54) * (2 * H + L + 2.54) * 2 * 0.155 / 1000;
}

function calculateArea(
  L: number, W: number, H: number, template: CartonTemplate,
): { area: number; formula: string } {
  let area = 0;
  let formula = '';

  if (template.type === 'custom' && template.paperLengthFormula && template.paperWidthFormula) {
    // 全自定义模板
    const values: Record<string, number> = { L, W, H };
    if (template.customParameters) {
      for (const p of template.customParameters) {
        values[p.name] = p.defaultValue;
      }
    }
    const paperLength = evaluateFormula(template.paperLengthFormula, values);
    const paperWidth = evaluateFormula(template.paperWidthFormula, values);
    area = (paperLength * paperWidth) / 10000;
    formula = `自定义计算: 纸长=${paperLength.toFixed(1)}cm × 纸宽=${paperWidth.toFixed(1)}cm`;
  } else {
    // 标准/半定制模板
    const mx = template.jointMarginX ?? 5;
    const my = template.jointMarginY ?? 3;

    formula = buildStandardFormula(template);

    switch (template.formula) {
      case 'inner_box':
        area = calculateInnerBoxArea(L, W, H);
        break;
      case 'airplane_box':
        area = calculateAirplaneBoxArea(L, W, H);
        break;
      case 'heaven_earth_box':
        area = calculateHeavenEarthBoxArea(L, W, H);
        break;
      case 'outer_box':
      default:
        area = calculateOuterBoxArea(L, W, H, mx, my);
        break;
    }
  }

  return { area, formula };
}

export function calculateQuotation(params: {
  length: number;
  width: number;
  height: number;
  isInnerDiameter: boolean;
  flute: FluteType;
  surfaceGram: number;
  innerGram: number;
  coreGram: number;
  printingColors: number;
  specialProcesses: SpecialProcess[];
  boardPrice: number;
  wasteRate: number;
  profitMargin: number;
  taxRate: number;
  quantity: number;
  template: CartonTemplate;
}): CalculationResult {
  let { length: L, width: W, height: H } = params;

  // 内径补偿
  if (params.isInnerDiameter) {
    const compensation = INNER_COMPENSATION[getFluteLayers(params.flute)] || 0.3;
    L += compensation;
    W += compensation;
    H += compensation;
  }

  // 计算面积
  const { area, formula } = calculateArea(L, W, H, params.template);

  // 纸料成本
  const materialCost = area * params.boardPrice;

  // 损耗成本
  const wasteCost = materialCost * params.wasteRate;

  // 工艺成本
  const printingCost = params.printingColors > 0
    ? (PRINTING_PRICE_TIERS[Math.min(params.printingColors - 1, PRINTING_PRICE_TIERS.length - 1)] || 0.30) * area
    : 0;
  const specialCost = params.specialProcesses.reduce((sum, p) => sum + (p.cost * area), 0);
  const processCost = printingCost + specialCost;

  // 基础成本（不含利润和税）
  const baseCost = materialCost + wasteCost + processCost;
  const costWithProfit = baseCost * (1 + params.profitMargin);
  const totalCost = costWithProfit;
  const unitPrice = totalCost * (1 + params.taxRate);

  // 估算重量
  const totalGram = params.surfaceGram + params.innerGram + params.coreGram;
  const materialWeight = area * totalGram / 1000;

  return {
    area: Math.round(area * 10000) / 10000,
    materialWeight: Math.round(materialWeight * 100) / 100,
    baseCost: Math.round(baseCost * 100) / 100,
    totalCost: Math.round(totalCost * 100) / 100,
    unitPrice: Math.round(unitPrice * 100) / 100,
    totalPrice: Math.round(unitPrice * params.quantity * 100) / 100,
    costBreakdown: {
      materialCost: Math.round(materialCost * 100) / 100,
      wasteCost: Math.round(wasteCost * 100) / 100,
      processCost: Math.round(processCost * 100) / 100,
      profit: Math.round(baseCost * params.profitMargin * 100) / 100,
      tax: Math.round(costWithProfit * params.taxRate * 100) / 100,
    },
    formula,
  };
}

// 查找相似历史报价
export function findSimilarQuotations(
  current: { length: number; width: number; height: number; flute: FluteType },
  history: Array<{ id: string; createdAt: string; length: number; width: number; height: number; flute: FluteType; result: CalculationResult }>,
): Array<{ id: string; date: string; unitPrice: number; materialCostRatio: number; difference: number }> {
  return history
    .filter((h) => {
      if (h.flute !== current.flute) return false;
      const sizeDiff = Math.abs(h.length - current.length) / current.length +
        Math.abs(h.width - current.width) / current.width +
        Math.abs(h.height - current.height) / current.height;
      return sizeDiff / 3 < 0.1;
    })
    .slice(0, 3)
    .map((h) => {
      const ratio = h.result.costBreakdown.materialCost / h.result.baseCost;
      return {
        id: h.id,
        date: h.createdAt,
        unitPrice: h.result.unitPrice,
        materialCostRatio: Math.round(ratio * 10000) / 100,
        difference: Math.round((h.result.unitPrice - current.length * 0) * 100) / 100,
      };
    });
}

export function formatPrice(price: number): string {
  return `¥${price.toFixed(2)}`;
}