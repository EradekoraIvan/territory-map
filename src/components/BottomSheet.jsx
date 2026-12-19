import React from 'react';
import { MapPin, CheckCircle2, ChevronUp, ChevronDown } from 'lucide-react';

export default function BottomSheet({ myTerritories, isCollapsed, onToggle, onSelectTerritory }) {
  return (
    <div className={`bottom-sheet ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="bottom-sheet-handle" onClick={onToggle}>
        <div className="drag-indicator"></div>
        <div className="sheet-title-row">
          <div className="sheet-title">
            <MapPin size={16} color="#16a34a" />
            <span>Мои участки</span>
            <span className="sheet-badge">{myTerritories.length}</span>
          </div>
          {isCollapsed ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>
      {!isCollapsed && (
        <div className="bottom-sheet-content">
          {myTerritories.map((t) => (
            <div
              key={t.id}
              className="my-territory-card"
              onClick={() => onSelectTerritory(t)}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '13px' }}>{t.title}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>{t.areaName}</div>
              </div>
              <span className="status-pill pill-green">
                <CheckCircle2 size={12} /> В работе
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
