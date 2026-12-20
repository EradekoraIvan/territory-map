import React, { useState, useEffect } from 'react';
import { Plus, Trash2, AlertTriangle, Users, ArrowLeftRight, ChevronDown, X } from 'lucide-react';
import TerritoryNotes from './TerritoryNotes';
import TerritoryRefusals from './TerritoryRefusals';
import TerritoryGroup from './TerritoryGroup';


export default function TerritoryModal({ territory, onClose, onRequest, requestSent, initialMinimized = false, onReturnTerritory, myCount = 0, onSwitchTerritory }) {
  if (!territory) return null;
  const isMine = territory.status === 'mine';
  const isFreeOrStale = territory.status === 'free' || territory.status === 'stale';
  const isClosed = territory.status === 'occupied' || territory.status === 'resting';
  const districtOnly = (territory.district || '').split('/')[0].trim();
  const [isMinimized, setIsMinimized] = useState(initialMinimized);
  const [isClosing, setIsClosing] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [confirmReturn, setConfirmReturn] = useState(false);
  
  const [notesByTerritory, setNotesByTerritory] = useState({});
  const [partnersByTerritory, setPartnersByTerritory] = useState({});
  const [expandedNoteId, setExpandedNoteId] = useState(null);

  const territoryId = territory.id;
  const notes = notesByTerritory[territoryId] || [];
  const setNotes = (newNotes) => {
    setNotesByTerritory(prev => ({
      ...prev,
      [territoryId]: typeof newNotes === 'function' ? newNotes(prev[territoryId] || []) : newNotes
    }));
  };

  const partners = partnersByTerritory[territoryId] || [];
  const setPartners = (newPartners) => {
    setPartnersByTerritory(prev => ({
      ...prev,
      [territoryId]: typeof newPartners === 'function' ? newPartners(prev[territoryId] || []) : newPartners
    }));
  };

  useEffect(() => {
    setIsVisible(false);
    setIsMinimized(initialMinimized);
    setIsClosing(false);
    setConfirmReturn(false);
    setActiveTab(null);
    setExpandedNoteId(null);
    const frame = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [territoryId, initialMinimized]);

  const handleSmoothClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 480);
  };
  const [activeTab, setActiveTab] = useState(null);
  const [refusalsByTerritory, setRefusalsByTerritory] = useState({});
  const refusals = refusalsByTerritory[territory.id] ?? (territory.refusals || []);
  const [touchStartY, setTouchStartY] = useState(null);
  const handleTouchStart = (e) => setTouchStartY(e.touches[0].clientY);
  const handleSwipeDown = (e) => {
    if (touchStartY === null) return;
    const diff = e.changedTouches[0].clientY - touchStartY;
    if (diff > 45) {
      setIsMinimized(true);
    }
    setTouchStartY(null);
  };
  const handleSwipeUp = (e) => {
    if (touchStartY === null) return;
    const diff = touchStartY - e.changedTouches[0].clientY;
    if (diff > 30) setIsMinimized(false);
    setTouchStartY(null);
  };
  const handleDeleteRefusal = (refusalId) => {
    setRefusalsByTerritory((prev) => ({
      ...prev,
      [territory.id]: refusals.filter((r) => r.id !== refusalId),
    }));
  };

  const handleRemovePartner = (partnerId) => {
    setPartners(partners.filter((p) => p.id !== partnerId));
  };

  const handleSelectPartner = (name) => {
    if (partners.some((p) => p.name === name)) return;
    setPartners([...partners, { id: Date.now(), name }]);
  };
  const handleClearPartners = () => setPartners([]);
  const handleInputFocus = (e) => {
    const el = e.target;
    setTimeout(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 250);
  };

  const autoResizeTextarea = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  return (
    <div 
      onClick={() => { if (!isMinimized) setIsMinimized(true); }} 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        pointerEvents: isMinimized || isClosing ? 'none' : 'auto',
        backgroundColor: isMinimized || !isVisible ? 'rgba(15, 23, 42, 0)' : 'rgba(15, 23, 42, 0.45)', 
        opacity: isClosing ? 0 : 1,
        display: 'flex', 
        alignItems: 'flex-end', 
        justifyContent: 'center', 
        zIndex: 1150,
        transition: 'opacity 0.5s ease, background-color 0.5s ease'
      }}
    >
      <div className="modal-card tm-modal-card" 
        onClick={(e) => { 
          if (isMinimized) {
            setIsMinimized(false);
            document.querySelector('.leaflet-popup-close-button')?.click();
            return;
          }
          e.stopPropagation(); 
          if (activeTab && !isMinimized) setActiveTab(null); 
          if (expandedNoteId && !isMinimized) setExpandedNoteId(null);
        }} 
        onTouchStart={handleTouchStart}
        onTouchEnd={isMinimized ? handleSwipeUp : handleSwipeDown}
        style={{ 
          backgroundColor: '#f8fafc', 
          color: '#0f172a', 
          width: '100%', 
          maxWidth: '600px', 
          height: isMinimized ? '58px' : (isMine ? '82dvh' : 'auto'), 
          maxHeight: '92dvh', 
          borderTopLeftRadius: '18px', 
          borderTopRightRadius: '18px', 
          padding: '12px 16px 14px 16px', 
          boxShadow: '0 -10px 30px -5px rgba(15, 23, 42, 0.15)', 
          display: 'flex', 
          flexDirection: 'column', 
          overflow: 'hidden',
          pointerEvents: 'auto',
          cursor: isMinimized ? 'pointer' : 'default',
          transform: isClosing ? 'translateY(100%)' : (isVisible ? 'translateY(0)' : 'translateY(100%)'),
          transition: isClosing ? 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)' : 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), height 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
          animation: isClosing ? 'none' : undefined
        }}
      >
        <div className="modal-header" 
          onTouchStart={handleTouchStart} 
          onTouchEnd={isMinimized ? handleSwipeUp : handleSwipeDown} 
          style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            paddingBottom: '8px', 
            borderBottom: '1px solid rgba(226, 232, 240, 0.8)', 
            flexShrink: 0,
            backgroundColor: 'rgba(248, 250, 252, 0.85)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)'
          }}
        >
          <div style={{ width: '36px', height: '4px', borderRadius: '999px', backgroundColor: '#cbd5e1', margin: '0 auto 6px auto' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800' }}>{territory.name || `Участок №${territory.id}`}</h3>
                <span className={`status-pill status-${territory.status}`} style={{ fontSize: '11px', padding: '2px 8px' }}>
                  {isMine && 'Мой'}
                  {territory.status === 'free' && 'Свободен'}
                  {territory.status === 'stale' && 'Залежался'}
                  {territory.status === 'occupied' && 'Занят'}
                  {territory.status === 'resting' && 'Отдых'}
                </span>
                {isMinimized && <span style={{ fontSize: '13px', color: '#64748b' }}>• Развернуть</span>}
              </div>
              {districtOnly && !isMinimized && <div style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>Район: {districtOnly}</div>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {isMine && myCount > 1 && (
                <button type="button" onClick={onSwitchTerritory} title="Следующий мой участок" style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#2563eb', flexShrink: 0 }}>
                  <ArrowLeftRight size={17} />
                </button>
              )}
              <button type="button" onClick={(e) => { e.stopPropagation(); handleSmoothClose(); }} title="Закрыть и вернуться к списку" style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569', flexShrink: 0 }}>
                <X size={17} />
              </button>
            </div>
          </div>
        </div>
        {!isMinimized && (
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        {isClosed && (
          <div style={{ marginTop: '12px', padding: '12px', background: '#fef2f2', borderRadius: '10px', color: '#991b1b', fontSize: '14px' }}>
            {territory.status === 'occupied' ? `🔒 Участок занят до ${territory.until || '15.03.2027'}.` : `⏳ Участок на обязательном отдыхе (6 мес.) до ${territory.until || '10.05.2027'}.`}
          </div>
        )}
        {isFreeOrStale && (
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '10px', fontSize: '13.5px', color: '#475569', border: '1px solid #e2e8f0' }}>
              Участок свободен. После подтверждения руководителя вам откроются заметки и история «грубых отказов».
            </div>
            <button onClick={() => onRequest && onRequest(territory.id)} disabled={requestSent} style={{ width: '100%', padding: '13px', borderRadius: '10px', border: 'none', background: requestSent ? '#94a3b8' : '#2563eb', color: '#fff', fontWeight: '700', fontSize: '14.5px', cursor: requestSent ? 'default' : 'pointer' }}>
              {requestSent ? '⏳ Запрос отправлен' : 'Запросить участок'}
            </button>
          </div>
        )}

        {isMine && (
          <div className="tm-landscape-grid">
            <div 
              className="tm-landscape-main"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              style={{ flex: 1, overflow: 'hidden', minHeight: 0, display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '10px', paddingBottom: '8px' }}
            >
              {activeTab !== null ? (
                <div 
                  onClick={() => setActiveTab(null)} 
                  style={{ padding: '9px 12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontSize: '13.5px', fontWeight: '700', color: '#475569' }}
                >
                  <span>📝 Личные заметки ({notes.length})</span>
                  <span style={{ fontSize: '12px', color: '#2563eb' }}>Развернуть</span>
                </div>
              ) : (
                <TerritoryNotes
                  notes={notes}
                  setNotes={setNotes}
                  expandedNoteId={expandedNoteId}
                  setExpandedNoteId={setExpandedNoteId}
                  onInputFocus={handleInputFocus}
                />
              )}
              {activeTab === 'refusal' && (
                <TerritoryRefusals
                  refusals={refusals}
                  onAddRefusal={(newRefusal) => {
                    setRefusalsByTerritory((prev) => ({ ...prev, [territory.id]: [...refusals, newRefusal] }));
                    setActiveTab(null);
                  }}
                  onDeleteRefusal={handleDeleteRefusal}
                  onInputFocus={handleInputFocus}
                />
              )}
              {activeTab === 'group' && (
                <TerritoryGroup
                  partners={partners}
                  onSelectPartner={handleSelectPartner}
                  onRemovePartner={handleRemovePartner}
                  onClearPartners={handleClearPartners}
                  onInputFocus={handleInputFocus}
                />
              )}
            </div>
            <div className="tm-landscape-actions">
              {activeTab === null && (
                !confirmReturn ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReturn(true)}
                    style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#334155', fontWeight: '700', fontSize: '13.5px', cursor: 'pointer', flexShrink: 0 }}
                  >
                    ✅ Сдать участок
                  </button>
                ) : (
                  <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                    <div style={{ fontSize: '13.5px', color: '#334155', fontWeight: '500', lineHeight: '1.4' }}>
                      Сдать участок? Личные заметки и группа будут очищены, а участок уйдёт на обязательный отдых на 6 мес. (грубые отказы сохранятся).
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setConfirmReturn(false)}
                        style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#334155', fontWeight: '600', fontSize: '13.5px', cursor: 'pointer' }}
                      >
                        Отмена
                      </button>
                      <button
                        type="button"
                        onClick={() => { setNotes([]); setPartners([]); setConfirmReturn(false); onReturnTerritory && onReturnTerritory(territory.id); }}
                        style={{ flex: 1, padding: '9px', borderRadius: '8px', border: 'none', background: '#16a34a', color: '#ffffff', fontWeight: '600', fontSize: '13.5px', cursor: 'pointer' }}
                      >
                        Да, сдать
                      </button>
                    </div>
                  </div>
                )
              )}
              <div onClick={(e) => e.stopPropagation()} className="tm-tabs-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', paddingTop: '10px', borderTop: '1px solid #f1f5f9', flexShrink: 0, backgroundColor: '#ffffff' }}>
                <button type="button" onClick={() => setActiveTab(activeTab === 'refusal' ? null : 'refusal')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px', borderRadius: '10px', border: activeTab === 'refusal' ? '2px solid #e11d48' : '1px solid #fecdd3', background: activeTab === 'refusal' ? '#ffe4e6' : '#fff1f2', color: '#be123c', fontWeight: '700', fontSize: '13.5px', cursor: 'pointer' }}>
                  <AlertTriangle size={16} /> Грубый отказ ({refusals.length})
                </button>
                <button type="button" onClick={() => setActiveTab(activeTab === 'group' ? null : 'group')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px', borderRadius: '10px', border: activeTab === 'group' ? '2px solid #16a34a' : '1px solid #bbf7d0', background: activeTab === 'group' ? '#dcfce7' : '#f0fdf4', color: '#15803d', fontWeight: '700', fontSize: '13.5px', cursor: 'pointer' }}>
                  <Users size={16} /> Группа ({partners.length})
                </button>
              </div>
            </div>
          </div>
        )}
          </div>
        )}
      </div>
    </div>
  );
}

