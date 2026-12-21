import React, { useRef, useState } from 'react';
import { ChevronUp, CheckCircle2 } from 'lucide-react';

export default function BottomSheet({ myTerritories = [], isCollapsed, onToggle, onSelectTerritory }) {
  const touchStartY = useRef(0);
  const [cardTouchY, setCardTouchY] = useState(null);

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
      className="glass-sheet"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1080,
        maxWidth: '600px',
        margin: '0 auto',
        backgroundColor: 'rgba(237, 233, 254, 0.82)',
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        borderTopLeftRadius: '18px',
        borderTopRightRadius: '18px',
        boxShadow: '0 -8px 24px rgba(46, 16, 101, 0.2)',
        transform: isCollapsed ? 'translateY(calc(100% - 48px))' : 'translateY(0)',
        transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'transform',
        overflow: 'hidden',
      }}
    >
      <div
        className="bottom-sheet-handle glass-header-plum"
        onClick={onToggle}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          height: '48px',
          boxSizing: 'border-box',
          padding: '6px 12px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          cursor: 'pointer',
          userSelect: 'none',
          backgroundColor: 'transparent',
          borderTopLeftRadius: '18px',
          borderTopRightRadius: '18px',
          touchAction: 'none',
        }}
      >
        <div
          className="drag-indicator"
          style={{
            width: '36px',
            height: '4px',
            borderRadius: '999px',
            backgroundColor: 'rgba(255, 255, 255, 0.4)',
            margin: '0 auto 4px auto',
          }}
        />
        <div className="sheet-title-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#4ade80', boxShadow: '0 0 6px rgba(74, 222, 128, 0.8)', display: 'inline-block' }} />
            <span style={{ fontWeight: 700, fontSize: '15px', color: '#ffffff' }}>Мои участки</span>
            <span style={{ backgroundColor: 'rgba(255, 255, 255, 0.18)', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.25)', fontSize: '12px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px' }}>
              {myTerritories.length}
            </span>
          </div>
          <div style={{ transform: isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)', display: 'flex', alignItems: 'center', color: '#ffffff' }}>
            <ChevronUp size={20} />
          </div>
        </div>
      </div>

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
              onTouchStart={(e) => setCardTouchY(e.touches[0].clientY)}
              onTouchEnd={(e) => {
                if (cardTouchY !== null && Math.abs(e.changedTouches[0].clientY - cardTouchY) < 8) {
                  e.preventDefault();
                  setCardTouchY(null);
                  onToggle();
                  onSelectTerritory(t);
                }
                setCardTouchY(null);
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
                touchAction: 'manipulation',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a' }}>{t.title || `Участок #${t.number}`}</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{t.areaName || t.description || 'Район не указан'}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#dcfce7', color: '#15803d', fontSize: '11px', fontWeight: 600, padding: '4px 8px', borderRadius: '999px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                <CheckCircle2 size={12} />
                <span>В работе</span>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
