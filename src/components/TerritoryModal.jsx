import React, { useState, useEffect } from 'react';
import { Plus, Trash2, AlertTriangle, Users, ArrowLeftRight, ChevronDown, X, CheckCircle2, Crosshair } from 'lucide-react';
import TerritoryNotes from './TerritoryNotes';
import TerritoryRefusals from './TerritoryRefusals';
import TerritoryGroup from './TerritoryGroup';


export default function TerritoryModal({ territory, onClose, onRequest, requestSent, initialMinimized = false, onReturnTerritory, myCount = 0, onSwitchTerritory, onFocusTerritory }) {
  if (!territory) return null;
  const isMine = territory.status === 'mine';
  const isFreeOrStale = territory.status === 'free' || territory.status === 'stale';
  const isClosed = territory.status === 'occupied' || territory.status === 'resting';
  const districtOnly = (territory.district || '').split('/')[0].trim();
  const [isMinimized, setIsMinimized] = useState(initialMinimized);
  const [isClosing, setIsClosing] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [confirmReturn, setConfirmReturn] = useState(false);
  const [isDistrictOpen, setIsDistrictOpen] = useState(false);
  
  const [notesByTerritory, setNotesByTerritory] = useState({});
  const [partnersByTerritory, setPartnersByTerritory] = useState({});
  const [expandedNoteId, setExpandedNoteId] = useState(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    let prevH = vv.height;
    const onResize = () => {
      if (vv.height > prevH + 80) {
        setExpandedNoteId(null);
        setNotes((prev) => prev.filter((n) => n.text.trim().length > 0));
      }
      prevH = vv.height;
    };
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);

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
    setIsDistrictOpen(false);
    setActiveTab(null);
    setExpandedNoteId(null);
    const frame = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [territoryId, initialMinimized]);

  useEffect(() => {
    if (!isMinimized && !isClosing) {
      document.body.classList.add('tm-sheet-expanded');
      const leafletContainer = document.querySelector('.leaflet-container');
      const handlePointerDown = (e) => {
        setExpandedNoteId(null);
              setNotes(prev => prev.filter(n => n.text.trim().length > 0));
            };
      if (leafletContainer) {
        leafletContainer.addEventListener('pointerdown', handlePointerDown);
      }
      return () => {
        document.body.classList.remove('tm-sheet-expanded');
        if (leafletContainer) {
          leafletContainer.removeEventListener('pointerdown', handlePointerDown);
        }
      };
    }
  }, [isMinimized, isClosing]);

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
        top: 0, left: 0, right: 0, bottom: 0, 
        pointerEvents: 'none',
        backgroundColor: isMinimized || !isVisible ? 'rgba(15, 23, 42, 0)' : 'rgba(15, 23, 42, 0.45)', 
        opacity: isClosing ? 0 : 1,
        display: 'flex', 
        alignItems: 'flex-end', 
        justifyContent: 'center', 
        zIndex: 1150,
        transition: 'opacity 0.5s ease, background-color 0.5s ease'
      }}
    >
      <div className="tm-modal-card glass-sheet" 
        onClick={(e) => { 
          if (isMinimized) {
            setIsMinimized(false);
            document.querySelector('.leaflet-popup-close-button')?.click();
            return;
          }
          e.stopPropagation(); 
          if (e.target === e.currentTarget && activeTab && !isMinimized) setActiveTab(null); 
          if (expandedNoteId && !isMinimized) setExpandedNoteId(null);
              setNotes(prev => prev.filter(n => n.text.trim().length > 0));
            }} 
        onTouchEnd={isMinimized ? handleSwipeUp : undefined}
        style={{ 
          backgroundColor: 'rgba(237, 233, 254, 0.78)', 
          backdropFilter: 'blur(22px)', 
          WebkitBackdropFilter: 'blur(22px)', 
          color: '#0f172a', 
          width: '100%', 
          maxWidth: '600px', 
          height: isMinimized ? '58px' : (isMine ? '82vh' : 'auto'), 
          maxHeight: '92vh', 
          borderTopLeftRadius: '18px', 
          borderTopRightRadius: '18px', 
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          padding: '0 0 8px 0', 
          boxSizing: 'border-box',
          boxShadow: '0 -12px 32px rgba(46, 26, 71, 0.25)', 
          display: 'flex', 
          flexDirection: 'column', 
          overflow: 'hidden',
          pointerEvents: (isMinimized || activeTab !== null || confirmReturn) ? 'auto' : 'none',
          cursor: isMinimized ? 'pointer' : 'default',
          transform: isClosing ? 'translateY(100%)' : (isVisible ? 'translateY(0)' : 'translateY(100%)'),
          transition: isClosing ? 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)' : 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), height 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
          animation: isClosing ? 'none' : undefined
        }}
      >
        <div className="tm-modal-header glass-header-plum" 
          onTouchStart={handleTouchStart} 
          onTouchEnd={isMinimized ? handleSwipeUp : handleSwipeDown} 
          style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            background: 'linear-gradient(135deg, rgba(88, 60, 135, 0.84) 0%, rgba(67, 43, 108, 0.88) 100%)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.18)',
            color: '#ffffff',
            padding: '8px 10px 8px 10px',
            flexShrink: 0,
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            width: '100%',
            boxSizing: 'border-box',
            alignItems: 'stretch',
            position: 'relative',
            zIndex: 2,
            pointerEvents: 'auto',
            boxShadow: '0 4px 14px rgba(46, 16, 101, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.28)'
          }}
        >
          <div style={{ width: '36px', height: '4px', borderRadius: '999px', backgroundColor: 'rgba(255, 255, 255, 0.4)', margin: '0 auto 2px auto' }} />
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: '#ffffff' }}>{territory.name || `Участок №${territory.id}`}</h3>
              {districtOnly && !isMinimized && (
                <button type="button" title="Показать/скрыть улицы" onClick={(e) => { e.stopPropagation(); setIsDistrictOpen(!isDistrictOpen); }} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', color: '#ffffff', background: 'rgba(255, 255, 255, 0.16)', border: '1px solid rgba(255, 255, 255, 0.28)', borderRadius: '999px', padding: 0, cursor: 'pointer' }}>
                  <ChevronDown size={14} style={{ transform: isDistrictOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                </button>
              )}
              <span className={isMine ? undefined : `status-pill status-${territory.status}`} style={isMine ? { backgroundColor: '#dcfce7', color: '#15803d', borderRadius: '999px', padding: '2px 9px', fontSize: '11px', fontWeight: 700 } : { fontSize: '11px', padding: '2px 8px' }}>
                {isMine && 'Мой'}
                {territory.status === 'free' && 'Свободен'}
                {territory.status === 'stale' && 'Залежался'}
                {territory.status === 'occupied' && 'Занят'}
                {territory.status === 'resting' && 'Отдых'}
              </span>
              
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto', marginTop: '-4px', marginRight: '-2px' }}>
              {isMine && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onFocusTerritory) onFocusTerritory(territory);
                    setIsMinimized(true);
                  }}
                  title="Показать участок на карте"
                  style={{
                    width: '28px',
                    minWidth: '28px',
                    height: '28px',
                    minHeight: '28px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255, 255, 255, 0.18)',
                    border: '1px solid rgba(255, 255, 255, 0.35)',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                    flexShrink: 0,
                  }}
                >
                  <Crosshair size={14} />
                </button>
              )}
              {isMine && myCount > 1 && (
                <button type="button" onClick={onSwitchTerritory} title="Следующий мой участок" style={{ background: 'rgba(255, 255, 255, 0.16)', border: '1px solid rgba(255, 255, 255, 0.28)', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#ffffff', flexShrink: 0 }}>
                  <ArrowLeftRight size={17} />
                </button>
              )}
              <button type="button" onClick={(e) => { e.stopPropagation(); handleSmoothClose(); }} title="Закрыть и вернуться к списку" style={{ background: 'rgba(255, 255, 255, 0.16)', border: '1px solid rgba(255, 255, 255, 0.28)', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#ffffff', flexShrink: 0 }}>
                <X size={17} />
              </button>
            </div>
          </div>
          {districtOnly && !isMinimized && isDistrictOpen && <div style={{ fontSize: '12.5px', color: '#ede9fe', marginTop: '4px' }}>Район: {districtOnly}</div>}
        </div>
        {!isMinimized && (
          <div className="tm-modal-body" onClick={(e) => { if (e.target !== e.currentTarget) return; setActiveTab(null); setConfirmReturn(false); setExpandedNoteId(null); setNotes(prev => prev.filter(n => n.text.trim().length > 0)); }} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', width: '100%', padding: '8px 10px 0 10px', boxSizing: 'border-box', pointerEvents: (activeTab !== null || confirmReturn) ? 'auto' : 'none' }}>
        {isClosed && (
          <div style={{ marginTop: '12px', padding: '12px', background: '#fef2f2', borderRadius: '10px', color: '#991b1b', fontSize: '14px', pointerEvents: 'auto' }}>
            {territory.status === 'occupied' ? `🔒 Участок занят до ${territory.until || '15.03.2027'}.` : `⏳ Участок на обязательном отдыхе (6 мес.) до ${territory.until || '10.05.2027'}.`}
          </div>
        )}
        {isFreeOrStale && (
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px', pointerEvents: 'auto' }}>
            <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '10px', fontSize: '13.5px', color: '#475569', border: '1px solid #e2e8f0' }}>
              Участок свободен. После подтверждения ответственного за участки вам откроются заметки и история «грубых отказов».
            </div>
            <button onClick={() => onRequest && onRequest(territory.id)} disabled={requestSent} style={{ width: '100%', padding: '13px', borderRadius: '10px', border: 'none', background: requestSent ? '#94a3b8' : '#2563eb', color: '#fff', fontWeight: '700', fontSize: '14.5px', cursor: requestSent ? 'default' : 'pointer' }}>
              {requestSent ? '⏳ Запрос отправлен' : 'Запросить участок'}
            </button>
          </div>
        )}

        {isMine && (
          <div className="tm-landscape-grid" style={{ pointerEvents: (activeTab !== null || confirmReturn) ? 'auto' : 'none', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
            <div 
              className="tm-landscape-main"
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setActiveTab(null);
                  setConfirmReturn(false);
                  setExpandedNoteId(null);
              setNotes(prev => prev.filter(n => n.text.trim().length > 0));
            }
              }}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              style={{ flex: 1, overflow: 'hidden', minHeight: 0, display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '10px', paddingBottom: '8px', pointerEvents: (activeTab !== null || confirmReturn) ? 'auto' : 'none' }}
            >
              {activeTab !== null ? (
                <div 
                  onClick={(e) => { e.stopPropagation(); setActiveTab(null); setConfirmReturn(false); }} 
                  style={{ padding: '9px 12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontSize: '13.5px', fontWeight: '700', color: '#475569', pointerEvents: 'none' }}
                >
                  <span>📝 Заметки ({notes.length})</span>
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
                <div style={{ pointerEvents: 'auto' }}>
                  <TerritoryRefusals
                    refusals={refusals}
                    onAddRefusal={(newRefusal) => {
                      setRefusalsByTerritory((prev) => ({ ...prev, [territory.id]: [...refusals, newRefusal] }));
                      setActiveTab(null);
                    }}
                    onDeleteRefusal={handleDeleteRefusal}
                    onInputFocus={handleInputFocus}
                  />
                </div>
              )}
              {activeTab === 'group' && (
                <div style={{ pointerEvents: 'auto', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
                  <TerritoryGroup
                    partners={partners}
                    onSelectPartner={handleSelectPartner}
                    onRemovePartner={handleRemovePartner}
                    onClearPartners={handleClearPartners}
                    onInputFocus={handleInputFocus}
                  />
                </div>
              )}
            </div>
            <div className="tm-landscape-actions" style={{ pointerEvents: 'auto' }}>
              {activeTab === null && (
                !confirmReturn ? (
                  <button
                    type="button"
                    className="glass-btn glass-tint-emerald"
                    onClick={(e) => { e.stopPropagation(); setExpandedNoteId(null); setNotes(prev => prev.filter(n => n.text.trim().length > 0)); setConfirmReturn(true); }}
                    style={{ 
                      width: '100%', 
                      padding: '10px', 
                      borderRadius: '10px', 
                      border: '1px solid rgba(139, 92, 246, 0.25)', 
                      background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(243, 238, 255, 0.88) 100%)', 
                      boxShadow: '0 3px 8px rgba(88, 60, 135, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
                      color: '#2e1065', 
                      fontWeight: '700', 
                      fontSize: '13.5px', 
                      cursor: 'pointer', 
                      flexShrink: 0, 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      gap: '6px' 
                    }}
                  >
                    <CheckCircle2 size={16} color="#059669" /> Сдать участок
                  </button>
                ) : (
                  <div onClick={(e) => e.stopPropagation()} style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                    <div style={{ fontSize: '13.5px', color: '#334155', fontWeight: '500', lineHeight: '1.4' }}>
                      Сдать участок? Заметки и группа будут очищены, а участок уйдёт на обязательный отдых на 6 мес. (грубые отказы сохранятся).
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
              <div onClick={(e) => e.stopPropagation()} className="tm-tabs-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', paddingTop: '10px', borderTop: '1px solid rgba(148, 163, 184, 0.25)', flexShrink: 0, backgroundColor: 'transparent' }}>
                <button
                  type="button"
                  className={activeTab === 'refusal' ? 'glass-btn-active' : 'glass-btn glass-tint-rose'}
                  onClick={() => setActiveTab(activeTab === 'refusal' ? null : 'refusal')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '11px',
                    borderRadius: '10px',
                    border: activeTab === 'refusal' ? '1px solid rgba(255, 255, 255, 0.25)' : '1px solid rgba(139, 92, 246, 0.25)',
                    background: activeTab === 'refusal' ? 'linear-gradient(135deg, #6d4ca6 0%, #583c87 100%)' : 'linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(243, 238, 255, 0.88) 100%)',
                    color: activeTab === 'refusal' ? '#ffffff' : '#2e1065',
                    boxShadow: activeTab === 'refusal' ? '0 4px 12px rgba(88, 60, 135, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.3)' : '0 3px 8px rgba(88, 60, 135, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
                    fontWeight: '700',
                    fontSize: '13.5px',
                    cursor: 'pointer'
                  }}
                >
                  <AlertTriangle size={15} color="#dc2626" /> Грубый отказ ({refusals.length})
                </button>
                <button
                  type="button"
                  className={activeTab === 'group' ? 'glass-btn-active' : 'glass-btn glass-tint-indigo'}
                  onClick={() => setActiveTab(activeTab === 'group' ? null : 'group')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '11px',
                    borderRadius: '10px',
                    border: activeTab === 'group' ? '1px solid rgba(255, 255, 255, 0.25)' : '1px solid rgba(139, 92, 246, 0.25)',
                    background: activeTab === 'group' ? 'linear-gradient(135deg, #6d4ca6 0%, #583c87 100%)' : 'linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(243, 238, 255, 0.88) 100%)',
                    color: activeTab === 'group' ? '#ffffff' : '#2e1065',
                    boxShadow: activeTab === 'group' ? '0 4px 12px rgba(88, 60, 135, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.3)' : '0 3px 8px rgba(88, 60, 135, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
                    fontWeight: '700',
                    fontSize: '13.5px',
                    cursor: 'pointer'
                  }}
                >
                  <Users size={15} color="#059669" /> Группа ({partners.length})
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

