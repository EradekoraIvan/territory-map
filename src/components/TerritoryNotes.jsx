import React from 'react';
import { Trash2, ChevronDown } from 'lucide-react';

export default function TerritoryNotes({ notes, setNotes, expandedNoteId, setExpandedNoteId, onInputFocus }) {
  const autoResizeTextarea = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  const canAddNote = notes.length === 0 || notes[notes.length - 1].text.trim().length > 0;

  return (
    <div 
      style={{ width: '100%', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden', pointerEvents: 'none' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setNotes(notes.filter(item => item.text.trim().length > 0));
          if (setExpandedNoteId) setExpandedNoteId(null);
        }
      }}
    >
      <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#1e293b', marginBottom: '8px', flexShrink: 0, pointerEvents: 'auto' }}>
        Заметки
      </div>

      {notes.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px', maxHeight: '100%', overflowY: 'auto', pointerEvents: 'auto' }}>
          {notes.map((n) => {
            const isExpanded = expandedNoteId === n.id;
            return (
              <div
                key={n.id}
                onClick={(e) => e.stopPropagation()}
                className="glass-card"
                style={{
                  padding: '8px 10px',
                  background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(245, 243, 255, 0.88) 100%)',
                  borderRadius: '8px',
                  border: '1px solid rgba(139, 92, 246, 0.25)',
                  boxShadow: '0 3px 8px rgba(88, 60, 135, 0.1), inset 0 1px 0 #ffffff',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                {isExpanded ? (
                  <textarea
                    onBlur={() => {
                      setTimeout(() => {
                        setExpandedNoteId(null);
                        setNotes((prev) => prev.filter((item) => item.text.trim().length > 0));
                      }, 120);
                    }}
                    rows={1}
                    ref={(el) => autoResizeTextarea(el)}
                    onFocus={(e) => {
                      if (onInputFocus) onInputFocus(e);
                      autoResizeTextarea(e.target);
                    }}
                    placeholder="Введите заметку..."
                    value={n.text}
                    onChange={(e) => {
                      setNotes(notes.map((item) => (item.id === n.id ? { ...item, text: e.target.value } : item)));
                      autoResizeTextarea(e.target);
                    }}
                    style={{
                      flex: 1,
                      boxSizing: 'border-box',
                      padding: '2px 0',
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      fontSize: '13.5px',
                      resize: 'none',
                      overflowY: 'hidden',
                      minHeight: '28px',
                      lineHeight: '1.4',
                      fontFamily: 'inherit',
                      color: '#0f172a',
                    }}
                  />
                ) : (
                  <span
                    onClick={() => setExpandedNoteId(n.id)}
                    style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      flex: 1,
                      padding: '4px 0',
                      color: n.text.trim() ? '#0f172a' : '#94a3b8',
                      cursor: 'pointer',
                      fontSize: '13.5px',
                    }}
                  >
                    {n.text.trim() || 'Пустая заметка...'}
                  </span>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                  <button
                    type="button"
                    disabled={isExpanded && n.text.trim().length === 0}
                    onClick={() => {
                      if (isExpanded) {
                        setNotes(notes.filter(item => item.text.trim().length > 0 || item.id !== n.id));
                        setExpandedNoteId(null);
                      } else {
                        setExpandedNoteId(n.id);
                      }
                    }}
                    title={isExpanded ? 'Свернуть заметку' : 'Развернуть заметку'}
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: isExpanded && n.text.trim().length === 0 ? '#94a3b8' : '#334155',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: isExpanded && n.text.trim().length === 0 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <ChevronDown size={15} style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotes(notes.filter((item) => item.id !== n.id))}
                    title="Удалить заметку"
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: 'rgba(248, 250, 252, 0.9)',
                      color: '#64748b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        disabled={!canAddNote}
        className={canAddNote ? 'glass-btn-active' : 'glass-btn'}
        onClick={(e) => {
          e.stopPropagation();
          const newId = Date.now();
          setNotes([...notes, { id: newId, text: '' }]);
          setExpandedNoteId(newId);
          setTimeout(() => { const tas = document.querySelectorAll('textarea'); if (tas.length) tas[tas.length - 1].focus(); }, 50);
        }}
        style={{
          width: '100%',
          padding: '9px',
          borderRadius: '8px',
          background: canAddNote ? 'linear-gradient(135deg, #6d4ca6 0%, #583c87 100%)' : 'rgba(167, 139, 250, 0.45)',
          boxShadow: canAddNote ? '0 4px 12px rgba(88, 60, 135, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.3)' : 'none',
          border: canAddNote ? '1px solid rgba(255, 255, 255, 0.22)' : '1px solid rgba(139, 92, 246, 0.2)',
          color: '#fff',
          fontWeight: '600',
          fontSize: '13.5px',
          cursor: canAddNote ? 'pointer' : 'not-allowed',
          flexShrink: 0,
          pointerEvents: 'auto',
        }}
      >
        + Добавить заметку
      </button>
    </div>
  );
}

