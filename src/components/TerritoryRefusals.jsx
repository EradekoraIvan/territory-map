import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

export default function TerritoryRefusals({ refusals = [], onAddRefusal, onDeleteRefusal, onInputFocus }) {
  const [refAddress, setRefAddress] = useState('');
  const [refNote, setRefNote] = useState('');

  const isRefusalValid = refAddress.trim() !== '' && refNote.trim() !== '';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isRefusalValid) return;
    
    const now = new Date();
    const localDay = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    onAddRefusal({
      id: Date.now(), 
      address: refAddress.trim(), 
      note: refNote.trim(), 
      date: localDay.toISOString().slice(0, 10)
    });
    setRefAddress('');
    setRefNote('');
  };

  return (
    <div onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} style={{ padding: '10px', background: '#fff1f2', borderRadius: '10px', border: '1px solid #fecdd3' }}>
      {refusals.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '8px' }}>
          {refusals.map((r) => (
            <div key={r.id} style={{ padding: '7px 9px', background: '#fff', borderRadius: '6px', fontSize: '13px', border: '1px solid #fda4af', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{r.address}</strong> — {r.note} <span style={{ color: '#64748b' }}>({r.date})</span>
              </div>
              <button 
                type="button"
                onClick={() => onDeleteRefusal?.(r.id)}
                style={{ background: 'transparent', border: 'none', color: '#e11d48', cursor: 'pointer', padding: '0 0 0 8px' }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <input onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} autoFocus 
          type="text" 
          placeholder="Адрес (улица, дом, кв.)" 
          value={refAddress} 
          onChange={(e) => setRefAddress(e.target.value)} 
          onFocus={onInputFocus} 
          style={{ width: '100%', boxSizing: 'border-box', padding: '9px', borderRadius: '8px', border: '1px solid #fda4af', fontSize: '14px' }} 
        />
        <input onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} 
          type="text" 
          placeholder="Короткая заметка" 
          value={refNote} 
          onChange={(e) => setRefNote(e.target.value)} 
          onFocus={onInputFocus} 
          style={{ width: '100%', boxSizing: 'border-box', padding: '9px', borderRadius: '8px', border: '1px solid #fda4af', fontSize: '14px' }} 
        />
        <button 
          type="submit" 
          disabled={!isRefusalValid}
          style={{ 
            width: '100%', 
            padding: '9px', 
            borderRadius: '8px', 
            border: 'none', 
            background: isRefusalValid ? '#e11d48' : '#cbd5e1', 
            color: '#fff', 
            fontWeight: '600', 
            fontSize: '14px', 
            cursor: isRefusalValid ? 'pointer' : 'not-allowed' 
          }}
        >
          Добавить отказ
        </button>
      </form>
    </div>
  );
}
