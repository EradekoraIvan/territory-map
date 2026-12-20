import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Popup, useMapEvents } from 'react-leaflet';
import { INITIAL_ZOOM, INITIAL_TERRITORIES } from './territoriesData';
import HelpModal from './components/HelpModal';
import BottomSheet from './components/BottomSheet';
import TerritoryModal from './components/TerritoryModal';
import AuthScreen from './components/AuthScreen';
import { getStoredSession, clearSession } from './services/api';
import { LogOut } from 'lucide-react';
import './App.css';


function AutoClosePopup() {
  const map = useMapEvents({
    dragstart: () => {
      map.closePopup();
    },
  });
  return null;
}


export default function App() {
  const [session, setSession] = useState(() => getStoredSession());
  const [territories, setTerritories] = useState(INITIAL_TERRITORIES);
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [requestSent, setRequestSent] = useState({});
  const [showTapHint, setShowTapHint] = useState(false);

  const closeMapPopup = () => {
    const closeBtn = document.querySelector('.leaflet-popup-close-button');
    if (closeBtn) closeBtn.click();
  };

  useEffect(() => {
    if (session && session.token) {
      const seen = localStorage.getItem('rules_seen');
      if (!seen) setIsHelpOpen(true);
    }
  }, [session]);

  const handleCloseHelp = () => {
    localStorage.setItem('rules_seen', 'true');
    setIsHelpOpen(false);
    setShowTapHint(true);
  };

  if (!session || !session.token) {
    return <AuthScreen onAuthenticated={(data) => { localStorage.removeItem('rules_seen'); setIsHelpOpen(true); setSession(data); }} />;
  }

  const myTerritories = territories.filter((t) => t.status === 'mine');

  const handleNextTerritory = () => {
    closeMapPopup();
    if (!selectedTerritory || myTerritories.length <= 1) return;
    const currentIndex = myTerritories.findIndex((t) => t.id === selectedTerritory.id);
    const nextIndex = (currentIndex + 1) % myTerritories.length;
    const next = myTerritories[nextIndex];
    setSelectedTerritory({ ...next, name: next.title || next.name, district: next.areaName || next.district });
  };

  const handleRequest = (id) => {
    setRequestSent((prev) => ({ ...prev, [id]: true }));
  };

  const handleReturnTerritory = (id) => {
    setTerritories((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: 'resting', until: '6 мес. отдыха', notes: [], partners: [] }
          : t
      )
    );
    setSelectedTerritory(null);
  };

  return (
    <div className="app-container" onClick={() => setShowTapHint(false)}>
      {showTapHint && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="glass-modal-box"
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '260px',
            padding: '20px 18px 16px',
            borderRadius: '18px',
            zIndex: 1120,
            textAlign: 'center',
            boxShadow: '0 16px 36px rgba(46, 16, 101, 0.24)',
          }}
        >
          <div className="water-ripple-box">
            <div className="water-ripple-ring" />
            <div className="water-ripple-ring delay" />
            <div className="water-ripple-dot" />
          </div>
          <div style={{ fontSize: '15px', fontWeight: '800', color: '#1e1b4b', lineHeight: '1.35', marginBottom: '14px' }}>
            Выберите и нажмите на участок
          </div>
          <button
            type="button"
            onClick={() => setShowTapHint(false)}
            className="glass-btn-active"
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
            }}
          >
            Понятно
          </button>
        </div>
      )}
      <button
        onClick={() => {
          clearSession();
          setSession(null);
        }}
        title="Выйти"
        style={{ position: 'fixed', top: '16px', right: '68px', zIndex: 1050, width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#ffffff', color: '#1e293b', border: '1px solid #cbd5e1', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <LogOut size={18} />
      </button>

      <button
        onClick={() => setIsHelpOpen(true)}
        title="Справка и правила"
        style={{ position: 'fixed', top: '16px', right: '16px', zIndex: 1050, width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(180deg, rgba(102, 71, 154, 0.90) 0%, rgba(84, 57, 128, 0.94) 100%)', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.45)', boxShadow: '0 4px 12px rgba(46, 26, 71, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.5)', fontSize: '20px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        ?
      </button>
      <div className="map-wrapper">
        <MapContainer center={[48.4647, 35.0462]} zoom={INITIAL_ZOOM} style={{ width: '100%', height: '100%' }} zoomControl={false}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <AutoClosePopup />
          {territories.map((t) => {
            let fillColor = '#3b82f6';
            let color = '#2563eb';
            let className = '';
            if (!isHelpOpen && !showTapHint) {
              if (t.status === 'stale') {
                fillColor = '#f59e0b';
                color = '#d97706';
                className = 'pulse-stale-init';
              } else if (t.status === 'occupied' || t.status === 'resting') {
                fillColor = '#ef4444';
                color = '#dc2626';
              } else if (t.status === 'mine') {
                fillColor = '#22c55e';
                color = '#16a34a';
                className = 'pulse-mine-init';
              }
            } else {
              if (t.status === 'stale') {
                fillColor = '#f59e0b';
                color = '#d97706';
              } else if (t.status === 'occupied' || t.status === 'resting') {
                fillColor = '#ef4444';
                color = '#dc2626';
              } else if (t.status === 'mine') {
                fillColor = '#22c55e';
                color = '#16a34a';
              }
            }
            return (
              <Polygon key={`${t.id}-${!isHelpOpen && !showTapHint ? 'pulse' : 'idle'}`} positions={t.polygon} pathOptions={{ color, fillColor, fillOpacity: 0.4, weight: 2 }} className={className}>
                <Popup>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{t.title || t.name}</div>
                  <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{t.areaName || t.district}</div>
                  <button
                    onClick={(e) => {
                      e.target.closest('.leaflet-popup')?.querySelector('.leaflet-popup-close-button')?.click();
                      setSelectedTerritory({ ...t, name: t.title || t.name, district: t.areaName || t.district });
                    }}
                    style={{ marginTop: '8px', width: '100%', padding: '6px 10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                  >
                    Подробнее
                  </button>
                </Popup>
              </Polygon>
            );
          })}
        </MapContainer>
      </div>
      {selectedTerritory && (
        <TerritoryModal
          territory={selectedTerritory}
          onClose={() => setSelectedTerritory(null)}
          onRequest={handleRequest}
          onReturnTerritory={handleReturnTerritory}
          requestSent={!!requestSent[selectedTerritory.id]}
          myCount={myTerritories.length}
          onSwitchTerritory={handleNextTerritory}
        />
      )}
      {isHelpOpen && <HelpModal isOpen={isHelpOpen} onClose={handleCloseHelp} />}
      <BottomSheet
        myTerritories={myTerritories}
        isCollapsed={isCollapsed}
        onToggle={() => {
          closeMapPopup();
          setIsCollapsed(!isCollapsed);
        }}
        onSelectTerritory={(t) => {
          closeMapPopup();
          setSelectedTerritory({ ...t, name: t.title || t.name, district: t.areaName || t.district });
        }}
      />
    </div>
  );
}

