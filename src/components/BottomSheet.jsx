import React, { useRef } from 'react';
import { ChevronUp, CheckCircle2 } from 'lucide-react';

export default function BottomSheet({ myTerritories = [], isCollapsed, onToggle, onSelectTerritory }) {
  const touchStartY = useRef(0);

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;
    if (diff > 40 && isCollapsed) {
      onToggle();
    } else if (diff < -40 && !isCollapsed) {
      onToggle();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1080,
        maxWidth: '600px',
        margin: '0 auto',
        backgroundColor: '#ffffff',
        borderTopLeftRadius: '18px',
        borderTopRightRadius: '18px',
        boxShadow: '0 -6px 24px rgba(15, 23, 42, 0.16)',
        borderTop: '1px solid #e2e8f0',
        transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        onClick={onToggle}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          padding: '12px 16px',
          cursor: 'pointer',
          userSelect: 'none',
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '18px',
          borderTopRightRadius: '18px',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '4px',
            borderRadius: '999px',
            backgroundColor: '#cbd5e1',
            margin: '0 auto 8px auto',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#16a34a', display: 'inline-block' }} />
            <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>Мои участки</span>
            <span style={{ backgroundColor: '#dcfce7', color: '#15803d', fontSize: '12px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px' }}>
              {myTerritories.length}
            </span>
          </div>
          <div style={{ transform: isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)', display: 'flex', alignItems: 'center', color: '#64748b' }}>
            <ChevronUp size={20} />
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateRows: isCollapsed ? '0fr' : '1fr',
          transition: 'grid-template-rows 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div style={{ overflow: 'hidden', minHeight: 0 }}>
          <div style={{ maxHeight: '52dvh', overflowY: 'auto', padding: '4px 16px 16px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {myTerritories.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#64748b', fontSize: '13px', padding: '16px 8px', lineHeight: 1.5 }}>
                У вас пока нет активных участков. Нажмите на синий или жёлтый участок на карте, чтобы запросить его.
              </div>
            ) : (
              myTerritories.map((t) => (
                <button
                  key={t.id || t.number}
                  onClick={() => {
                    onToggle();
                    onSelectTerritory(t);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s, border-color 0.2s',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a' }}>{t.title || `Участок #${t.number}`}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{t.areaName || t.description || 'Район не указан'}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#dcfce7', color: '#15803d', fontSize: '11px', fontWeight: 600, padding: '4px 8px', borderRadius: '999px' }}>
                    <CheckCircle2 size={12} />
                    <span>В работе</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
