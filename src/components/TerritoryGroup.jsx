import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';

const EMPLOYEES_POOL = [
  'Марина Шевченко',
  'Сергей Бондаренко',
  'Ольга Петренко',
  'Дмитрий Мельник',
  'Елена Кравченко',
  'Андрей Коваленко',
  'Игорь Ткаченко',
  'Наталья Савченко',
];

export default function TerritoryGroup({ partners = [], onSelectPartner, onRemovePartner, onClearPartners, onInputFocus }) {
  const [searchQuery, setSearchQuery] = useState('');

  const availableEmployees = EMPLOYEES_POOL.filter(
    (name) => !partners.some((p) => p.name === name) && name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const handleSelect = (name) => {
    onSelectPartner(name);
    setSearchQuery('');
  };

  return (
    <div onClick={(e) => e.stopPropagation()} style={{ padding: '10px', background: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexShrink: 0 }}>
        <span style={{ fontSize: '13px', fontWeight: '700', color: '#15803d' }}>Участники обхода ({partners.length}):</span>
        {partners.length > 0 && (
          <button type="button" onClick={onClearPartners} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', color: '#475569', cursor: 'pointer', fontSize: '12px' }}>
            <Trash2 size={12} /> Очистить
          </button>
        )}
      </div>

      {partners.length === 0 ? (
        <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#64748b', flexShrink: 0 }}>Вы обходите участок в одиночку.</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '8px', maxHeight: '78px', overflowY: 'auto', flexShrink: 0, paddingRight: '2px' }}>
          {partners.map((p) => (
            <span key={p.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 8px', background: '#dcfce7', color: '#166534', border: '1px solid #86efac', borderRadius: '999px', fontSize: '12.5px', fontWeight: '600' }}>
              <span>{p.name}</span>
              {onRemovePartner && (
                <button type="button" onClick={() => onRemovePartner(p.id)} style={{ background: 'transparent', border: 'none', padding: 0, display: 'inline-flex', alignItems: 'center', color: '#15803d', cursor: 'pointer' }}>
                  <X size={13} />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      <input
        type="text"
        placeholder="Поиск по имени..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onFocus={onInputFocus}
        style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '8px', border: '1px solid #86efac', fontSize: '13.5px', marginBottom: '6px', flexShrink: 0 }}
      />

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '5px', paddingRight: '2px' }}>
        {availableEmployees.length === 0 ? (
          <span style={{ fontSize: '12.5px', color: '#64748b' }}>Нет доступных участников</span>
        ) : (
          availableEmployees.map((name) => (
            <button key={name} type="button" onClick={() => handleSelect(name)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', background: '#fff', border: '1px solid #bbf7d0', borderRadius: '8px', fontSize: '13.5px', cursor: 'pointer', textAlign: 'left', flexShrink: 0 }}>
              <span>{name}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#16a34a', fontWeight: '700' }}><Plus size={14} /> Добавить</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
