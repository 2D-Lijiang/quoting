import { useState } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import Input, { Select } from '../components/Input';
import Modal from '../components/Modal';
import { useStore } from '../store/useStore';
import type { CartonTemplate, TemplateType, CustomParameter } from '../types';

const FORMULA_OPTIONS = [
  { value: 'outer_box', label: '外箱公式: (L+W+Mx)×(W+2H+My)/10000' },
  { value: 'inner_box', label: '内盒公式: (L+W+8)×(W+H+6)/10000' },
  { value: 'airplane_box', label: '飞机盒公式: (L+4H+7)×(2W+3H+5)/10000' },
  { value: 'heaven_earth_box', label: '天地盒公式' },
];

const FORMULA_TEMPLATES: Record<string, { mx: number; my: number }> = {
  outer_box: { mx: 5, my: 3 },
  inner_box: { mx: 8, my: 6 },
  airplane_box: { mx: 7, my: 5 },
  heaven_earth_box: { mx: 2.54, my: 2.54 },
};

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  template?: CartonTemplate;
}

function EditModal({ isOpen, onClose, template }: EditModalProps) {
  const { addTemplate, updateTemplate } = useStore();
  const isEditing = !!template;
  const [name, setName] = useState(template?.name || '');
  const [type, setType] = useState<TemplateType>(template?.type || 'standard');
  const [description, setDescription] = useState(template?.description || '');
  const [boxType, setBoxType] = useState(template?.boxType || '');
  const [formula, setFormula] = useState(template?.formula || 'outer_box');
  const [jointMarginX, setJointMarginX] = useState(String(template?.jointMarginX ?? 5));
  const [jointMarginY, setJointMarginY] = useState(String(template?.jointMarginY ?? 3));
  const [defaultBoardPrice, setDefaultBoardPrice] = useState(String(template?.defaultBoardPrice ?? 3.5));
  const [defaultWasteRate, setDefaultWasteRate] = useState(String((template?.defaultWasteRate ?? 0.05) * 100));

  // 自定义模板参数
  const [customParams, setCustomParams] = useState<CustomParameter[]>(template?.customParameters || []);
  const [paperLengthFormula, setPaperLengthFormula] = useState(template?.paperLengthFormula || '');
  const [paperWidthFormula, setPaperWidthFormula] = useState(template?.paperWidthFormula || '');

  const handleSave = () => {
    if (!name.trim() || !boxType.trim()) return;

    const baseTemplate: Omit<CartonTemplate, 'id' | 'version' | 'createdAt' | 'updatedAt'> = {
      name,
      type,
      description,
      boxType,
      defaultBoardPrice: parseFloat(defaultBoardPrice) || 3.5,
      defaultWasteRate: (parseFloat(defaultWasteRate) || 5) / 100,
    };

    if (type === 'custom') {
      baseTemplate.customParameters = customParams;
      baseTemplate.paperLengthFormula = paperLengthFormula;
      baseTemplate.paperWidthFormula = paperWidthFormula;
    } else {
      baseTemplate.formula = formula;
      baseTemplate.jointMarginX = parseFloat(jointMarginX) || 5;
      baseTemplate.jointMarginY = parseFloat(jointMarginY) || 3;
    }

    if (isEditing && template) {
      updateTemplate(template.id, baseTemplate);
    } else {
      addTemplate(baseTemplate);
    }
    onClose();
  };

  const addCustomParam = () => {
    const p: CustomParameter = {
      id: `cp-${Date.now()}`,
      name: '新参数',
      defaultValue: 1,
      min: 0.1,
      max: 5,
      description: '',
    };
    setCustomParams([...customParams, p]);
  };

  const typeOptions = [
    { value: 'standard', label: '标准箱型（预置公式）' },
    { value: 'semi', label: '半定制模板（可调余量）' },
    { value: 'custom', label: '全自定义模板（自定义公式）' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditing ? '编辑模板' : '新增模板'}>
      <div className="space-y-3">
        <Input label="模板名称 *" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="箱型标签" placeholder="如：外箱、飞机盒" value={boxType} onChange={(e) => setBoxType(e.target.value)} />
        <Select label="模板类型" options={typeOptions} value={type} onChange={(e) => setType(e.target.value as TemplateType)} />
        <Input label="描述" value={description} onChange={(e) => setDescription(e.target.value)} />

        {type !== 'custom' ? (
          <>
            <Select
              label="计算公式"
              options={FORMULA_OPTIONS}
              value={formula}
              onChange={(e) => {
                setFormula(e.target.value);
                const defaults = FORMULA_TEMPLATES[e.target.value];
                if (defaults) {
                  setJointMarginX(String(defaults.mx));
                  setJointMarginY(String(defaults.my));
                }
              }}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input label="接头余量 X (cm)" type="number" value={jointMarginX} onChange={(e) => setJointMarginX(e.target.value)} />
              <Input label="接头余量 Y (cm)" type="number" value={jointMarginY} onChange={(e) => setJointMarginY(e.target.value)} />
            </div>
          </>
        ) : (
          <>
            <p className="text-xs text-[#C95E3A] bg-[#FFF3E0] p-2 rounded-lg">自定义模板：使用 L、W、H 代表长宽高，可自定义参数参与计算</p>

            {/* 自定义参数列表 */}
            {customParams.map((cp, i) => (
              <div key={cp.id || i} className="border border-[#F0E6D8] rounded-xl p-3 space-y-2">
                <Input
                  label="参数名（如：wingRatio）"
                  value={cp.name}
                  onChange={(e) => {
                    const next = [...customParams];
                    next[i] = { ...next[i], name: e.target.value };
                    setCustomParams(next);
                  }}
                />
                <div className="grid grid-cols-3 gap-2">
                  <Input label="默认值" type="number" value={String(cp.defaultValue)}
                    onChange={(e) => {
                      const next = [...customParams];
                      next[i] = { ...next[i], defaultValue: parseFloat(e.target.value) || 1 };
                      setCustomParams(next);
                    }}
                  />
                  <Input label="最小值" type="number" value={String(cp.min)}
                    onChange={(e) => {
                      const next = [...customParams];
                      next[i] = { ...next[i], min: parseFloat(e.target.value) || 0 };
                      setCustomParams(next);
                    }}
                  />
                  <Input label="最大值" type="number" value={String(cp.max)}
                    onChange={(e) => {
                      const next = [...customParams];
                      next[i] = { ...next[i], max: parseFloat(e.target.value) || 1 };
                      setCustomParams(next);
                    }}
                  />
                </div>
                <button className="text-xs text-[#D32F2F]" onClick={() => setCustomParams(customParams.filter((_, j) => j !== i))}>
                  删除参数
                </button>
              </div>
            ))}
            <Button variant="ghost" size="sm" onClick={addCustomParam}>+ 添加自定义参数</Button>

            <Input
              label="纸长计算公式（如: (L + W * wingRatio) + 5）"
              value={paperLengthFormula}
              onChange={(e) => setPaperLengthFormula(e.target.value)}
            />
            <Input
              label="纸宽计算公式（如: (W + 2*H + 3)）"
              value={paperWidthFormula}
              onChange={(e) => setPaperWidthFormula(e.target.value)}
            />
          </>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Input label="默认纸板单价" type="number" suffix="元/㎡" value={defaultBoardPrice} onChange={(e) => setDefaultBoardPrice(e.target.value)} />
          <Input label="默认损耗率 %" type="number" value={defaultWasteRate} onChange={(e) => setDefaultWasteRate(e.target.value)} />
        </div>

        <Button fullWidth onClick={handleSave}>
          {isEditing ? '保存修改' : '创建模板'}
        </Button>
      </div>
    </Modal>
  );
}

export default function TemplatePage() {
  const { state, deleteTemplate, duplicateTemplate } = useStore();
  const [editTarget, setEditTarget] = useState<CartonTemplate | undefined>();
  const [showModal, setShowModal] = useState(false);

  const handleEdit = (tpl?: CartonTemplate) => {
    setEditTarget(tpl);
    setShowModal(true);
  };

  const typeBadges: Record<TemplateType, string> = {
    standard: '标准',
    semi: '半定制',
    custom: '自定义',
  };

  const typeColors: Record<TemplateType, string> = {
    standard: 'bg-[#E8F5E9] text-[#2E7D32]',
    semi: 'bg-[#FFF8E1] text-[#F57F17]',
    custom: 'bg-[#FFF3E0] text-[#E65100]',
  };

  return (
    <div className="pb-24">
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#3E2723]">箱子模板</h1>
          <p className="text-sm text-[#A1887F] mt-0.5">管理箱型模板与计算公式</p>
        </div>
        <Button size="sm" onClick={() => handleEdit()}>
          + 新建
        </Button>
      </div>

      {state.templates.length === 0 ? (
        <div className="px-4 pt-20 text-center">
          <div className="text-5xl mb-4">📦</div>
          <p className="text-[#A1887F] text-sm">暂无模板</p>
          <p className="text-[#BCAAA4] text-xs mt-1">点击右上角创建第一个箱型模板</p>
        </div>
      ) : (
        <div className="px-4 space-y-3">
          {state.templates.map((tpl) => (
            <Card key={tpl.id} className="p-4" onClick={() => handleEdit(tpl)}>
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-[#3E2723] truncate">{tpl.name}</h4>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${typeColors[tpl.type]}`}>
                      {typeBadges[tpl.type]}
                    </span>
                  </div>
                  <p className="text-xs text-[#A1887F] mt-1">
                    {tpl.boxType} · v{tpl.version} · {tpl.description || '无描述'}
                  </p>
                  {tpl.type !== 'custom' && tpl.formula && (
                    <p className="text-[10px] text-[#BCAAA4] mt-1 truncate">
                      {FORMULA_OPTIONS.find((f) => f.value === tpl.formula)?.label || tpl.formula}
                    </p>
                  )}
                  {tpl.type === 'custom' && (
                    <p className="text-[10px] text-[#E65100] mt-1">自定义公式模板</p>
                  )}
                </div>
                <div className="flex gap-1 ml-2 shrink-0">
                  <button
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-[#F5F0E8] text-[#8D6E63] text-xs"
                    onClick={(e) => { e.stopPropagation(); duplicateTemplate(tpl.id); }}
                    title="复制"
                  >
                    ⊞
                  </button>
                  <button
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-[#FFEBEE] text-[#D32F2F] text-xs"
                    onClick={(e) => { e.stopPropagation(); deleteTemplate(tpl.id); }}
                    title="删除"
                  >
                    🗑
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <EditModal isOpen={showModal} onClose={() => setShowModal(false)} template={editTarget} />
    </div>
  );
}