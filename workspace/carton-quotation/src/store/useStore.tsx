import { createContext, useContext, useReducer, useEffect, type ReactNode, type Dispatch } from 'react';
import type {
  CartonTemplate, QuotationRecord, SystemSettings,
} from '../types';
import { DEFAULT_PROFIT_MARGINS } from '../types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { v4 as uuidv4 } from 'uuid';

// 默认模板
const DEFAULT_TEMPLATES: CartonTemplate[] = [
  {
    id: 'tpl-outer-box',
    name: '标准外箱',
    type: 'standard',
    description: '国标0201型外箱，适用于通用包装',
    boxType: '外箱',
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    jointMarginX: 5,
    jointMarginY: 3,
    formula: 'outer_box',
    defaultFlute: 'AB',
    defaultBoardPrice: 3.5,
    defaultWasteRate: 0.05,
  },
  {
    id: 'tpl-inner-box',
    name: '标准内盒',
    type: 'standard',
    description: '标准内盒/普通箱型',
    boxType: '内盒',
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    jointMarginX: 8,
    jointMarginY: 6,
    formula: 'inner_box',
    defaultFlute: 'B',
    defaultBoardPrice: 2.8,
    defaultWasteRate: 0.05,
  },
  {
    id: 'tpl-airplane',
    name: '飞机盒',
    type: 'standard',
    description: '飞机盒/扣底盒，适用于礼品包装',
    boxType: '飞机盒',
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    formula: 'airplane_box',
    defaultFlute: 'B',
    defaultBoardPrice: 3.0,
    defaultWasteRate: 0.05,
  },
];

const DEFAULT_SETTINGS: SystemSettings = {
  defaultBoardPrice: 3.5,
  defaultWasteRate: 0.05,
  defaultTaxRate: 0.13,
  defaultProfitMargins: { ...DEFAULT_PROFIT_MARGINS },
};

interface AppState {
  templates: CartonTemplate[];
  quotations: QuotationRecord[];
  settings: SystemSettings;
}

type Action =
  | { type: 'SET_TEMPLATES'; payload: CartonTemplate[] }
  | { type: 'ADD_TEMPLATE'; payload: CartonTemplate }
  | { type: 'UPDATE_TEMPLATE'; payload: CartonTemplate }
  | { type: 'DELETE_TEMPLATE'; payload: string }
  | { type: 'SET_QUOTATIONS'; payload: QuotationRecord[] }
  | { type: 'ADD_QUOTATION'; payload: QuotationRecord }
  | { type: 'DELETE_QUOTATION'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<SystemSettings> };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_TEMPLATES':
      return { ...state, templates: action.payload };
    case 'ADD_TEMPLATE':
      return { ...state, templates: [...state.templates, action.payload] };
    case 'UPDATE_TEMPLATE':
      return {
        ...state,
        templates: state.templates.map((t) =>
          t.id === action.payload.id ? action.payload : t,
        ),
      };
    case 'DELETE_TEMPLATE':
      return {
        ...state,
        templates: state.templates.filter((t) => t.id !== action.payload),
      };
    case 'SET_QUOTATIONS':
      return { ...state, quotations: action.payload };
    case 'ADD_QUOTATION':
      return { ...state, quotations: [action.payload, ...state.quotations] };
    case 'DELETE_QUOTATION':
      return {
        ...state,
        quotations: state.quotations.filter((q) => q.id !== action.payload),
      };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    default:
      return state;
  }
}

const initialState: AppState = {
  templates: loadFromStorage(STORAGE_KEYS.TEMPLATES, DEFAULT_TEMPLATES),
  quotations: loadFromStorage(STORAGE_KEYS.QUOTATIONS, []),
  settings: loadFromStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS),
};

interface StoreContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  // Template helpers
  addTemplate: (data: Omit<CartonTemplate, 'id' | 'version' | 'createdAt' | 'updatedAt'>) => void;
  updateTemplate: (id: string, updates: Partial<CartonTemplate>) => void;
  deleteTemplate: (id: string) => void;
  duplicateTemplate: (id: string) => void;
  // Quotation helpers
  addQuotation: (data: QuotationRecord) => void;
  deleteQuotation: (id: string) => void;
  // Settings helpers
  updateSettings: (updates: Partial<SystemSettings>) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // 持久化
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TEMPLATES, state.templates);
  }, [state.templates]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.QUOTATIONS, state.quotations);
  }, [state.quotations]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SETTINGS, state.settings);
  }, [state.settings]);

  const now = () => new Date().toISOString();

  const addTemplate = (data: Omit<CartonTemplate, 'id' | 'version' | 'createdAt' | 'updatedAt'>) => {
    const template: CartonTemplate = {
      ...data,
      id: `tpl-${uuidv4().slice(0, 8)}`,
      version: 1,
      createdAt: now(),
      updatedAt: now(),
    };
    dispatch({ type: 'ADD_TEMPLATE', payload: template });
  };

  const updateTemplate = (id: string, updates: Partial<CartonTemplate>) => {
    const existing = state.templates.find((t) => t.id === id);
    if (!existing) return;
    const updated: CartonTemplate = {
      ...existing,
      ...updates,
      version: existing.version + 1,
      updatedAt: now(),
      id,
    };
    dispatch({ type: 'UPDATE_TEMPLATE', payload: updated });
  };

  const deleteTemplate = (id: string) => {
    dispatch({ type: 'DELETE_TEMPLATE', payload: id });
  };

  const duplicateTemplate = (id: string) => {
    const existing = state.templates.find((t) => t.id === id);
    if (!existing) return;
    const duplicated: CartonTemplate = {
      ...existing,
      id: `tpl-${uuidv4().slice(0, 8)}`,
      name: `${existing.name} (副本)`,
      version: 1,
      createdAt: now(),
      updatedAt: now(),
    };
    dispatch({ type: 'ADD_TEMPLATE', payload: duplicated });
  };

  const addQuotation = (data: QuotationRecord) => {
    dispatch({ type: 'ADD_QUOTATION', payload: data });
  };

  const deleteQuotation = (id: string) => {
    dispatch({ type: 'DELETE_QUOTATION', payload: id });
  };

  const updateSettings = (updates: Partial<SystemSettings>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: updates });
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        dispatch,
        addTemplate,
        updateTemplate,
        deleteTemplate,
        duplicateTemplate,
        addQuotation,
        deleteQuotation,
        updateSettings,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}