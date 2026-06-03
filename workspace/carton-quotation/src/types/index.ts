// 楞型配置
export type FluteType = 'A' | 'B' | 'C' | 'E' | 'AB' | 'BC';

// 楞型伸长系数映射
export const FLUTE_COEFFICIENTS: Record<FluteType, number> = {
  'A': 1.53,
  'B': 1.36,
  'C': 1.50,
  'E': 1.27,
  'AB': 1.53 * 1.36,
  'BC': 1.50 * 1.36,
};

// 楞型显示名称
export const FLUTE_NAMES: Record<FluteType, string> = {
  'A': 'A楞',
  'B': 'B楞',
  'C': 'C楞',
  'E': 'E楞',
  'AB': 'AB楞(双坑)',
  'BC': 'BC楞(双坑)',
};

// 纸箱坑数
export type FluteLayers = 'single' | 'double' | 'triple';

// 模板类型
export type TemplateType = 'standard' | 'semi' | 'custom';

// 客户等级
export type CustomerLevel = 'normal' | 'regular' | 'vip';

// 客户等级对应利润率
export const DEFAULT_PROFIT_MARGINS: Record<CustomerLevel, number> = {
  'normal': 0.15,
  'regular': 0.10,
  'vip': 0.08,
};

// 自定义参数规则
export interface CustomParameter {
  id: string;
  name: string;       // 参数名称，如"翼长系数"
  defaultValue: number;
  min: number;
  max: number;
  description?: string;
}

// 自定义计算公式
export interface CustomFormula {
  target: 'paperLength' | 'paperWidth' | 'other';  // 计算目标
  expression: string;  // 表达式，如"mainLength + mainWidth * wingCoefficient + jointMargin"
}

// 纸箱模板
export interface CartonTemplate {
  id: string;
  name: string;           // 模板名称
  type: TemplateType;     // 模板类型
  description?: string;
  boxType: string;        // 箱型标签，如"飞机盒"、"天地盖"
  version: number;        // 版本号
  createdAt: string;
  updatedAt: string;
  
  // 基础公式参数（标准/半定制模板）
  jointMarginX?: number;  // 接头余量X，默认5
  jointMarginY?: number;  // 接头余量Y，默认3
  formula?: string;        // 预置公式标识
  
  // 全自定义模板参数
  customParameters?: CustomParameter[];  // 自定义参数列表
  paperLengthFormula?: string;           // 纸长计算公式
  paperWidthFormula?: string;           // 纸宽计算公式
  
  // 默认配置
  defaultFlute?: FluteType;
  defaultBoardPrice?: number;  // 默认纸板单价（元/㎡）
  defaultWasteRate?: number;   // 默认损耗率（%）
  
  // 结构示意图
  diagramUrl?: string;
}

// 分项成本
export interface CostBreakdown {
  materialCost: number;      // 纸料成本
  wasteCost: number;         // 损耗成本
  processCost: number;       // 工艺附加费
  profit: number;            // 利润
  tax: number;               // 税费
}

// 计算结果
export interface CalculationResult {
  area: number;              // 单箱用料面积（㎡）
  materialWeight: number;    // 估算重量（kg）
  baseCost: number;
  totalCost: number;         // 单个纸箱成本
  unitPrice: number;         // 单个纸箱报价（含税）
  totalPrice: number;        // 总报价
  costBreakdown: CostBreakdown;
  formula: string;           // 使用的计算公式
}

// 特殊工艺
export interface SpecialProcess {
  name: string;
  cost: number;
}

// 报价单
export interface QuotationRecord {
  id: string;
  customerName: string;
  customerLevel: CustomerLevel;
  quantity: number;         // 订单数量
  templateId: string;
  templateSnapshot: CartonTemplate;  // 模板快照（版本锁定）
  
  // 输入参数
  length: number;           // 长（cm）
  width: number;            // 宽（cm）
  height: number;           // 高（cm）
  isInnerDiameter: boolean; // 是否内径
  flute: FluteType;
  surfaceGram: number;      // 面纸克重
  innerGram: number;        // 里纸克重
  coreGram: number;         // 芯纸克重
  
  // 工艺参数
  printingColors: number;   // 印刷色数
  specialProcesses: SpecialProcess[];
  
  // 商业参数
  boardPrice: number;       // 纸板单价（元/㎡）
  wasteRate: number;        // 损耗率
  profitMargin: number;     // 利润率
  taxRate: number;          // 税率
  
  // 计算结果
  result: CalculationResult;
  
  // 元数据
  createdAt: string;
  boardPriceAtTime: number; // 创建时的纸板单价，用于追溯
  notes?: string;
}

// 系统设置
export interface SystemSettings {
  defaultBoardPrice: number;
  defaultWasteRate: number;
  defaultTaxRate: number;
  defaultProfitMargins: Record<CustomerLevel, number>;
}

// 对比结果
export interface SimilarQuotation {
  id: string;
  date: string;
  unitPrice: number;
  materialCostRatio: number;
  difference: number;
}

// 统计数据
export interface QuotationStats {
  totalCount: number;
  totalAmount: number;
  avgUnitPrice: number;
}
