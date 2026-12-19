import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Popup } from 'react-leaflet';
import { INITIAL_ZOOM, INITIAL_TERRITORIES } from './territoriesData';
import HelpModal from './components/HelpModal';
import BottomSheet from './components/BottomSheet';
import TerritoryModal from './components/TerritoryModal';
import AuthScreen from './components/AuthScreen';
import { getStoredSession, clearSession } from './services/api';
import { LogOut } from 'lucide-react';
import './App.css';

export default function App() {
  const [session, setSession] = useState(() => getStoredSession());
  const [territories] = useState(INITIAL_TERRITORIES);
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  const [initialMinimized, setInitialMinimized] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [requestSent, setRequestSent] = useState({});

  useEffect(() => {
    if (session && session.token) {
      const seen = localStorage.getItem('rules_seen');
      if (!seen) setIsHelpOpen(true);

      const myT = territories.filter((t) => t.status === 'mine');
      if (!selectedTerritory && myT.length > 0) {
        const first = myT[0];
        setSelectedTerritory({ ...first, name: first.title || first.name, district: first.areaName || first.district });
        setInitialMinimized(true);
      }
    }
  }, [session]);

  const handleCloseHelp = () => {
    localStorage.setItem('rules_seen', 'true');
    setIsHelpOpen(false);
  };

  if (!session || !session.token) {
    return <AuthScreen onAuthenticated={(data) => setSession(data)} />;
  }

  const myTerritories = territories.filter((t) => t.status === 'mine');

  const handleRequest = (id) => {
    setRequestSent((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="app-container">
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
        style={{ position: 'fixed', top: '16px', right: '16px', zIndex: 1050, width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#ffffff', color: '#1e293b', border: '1px solid #cbd5e1', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', fontSize: '20px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        ?
      </button>
      <div className="map-wrapper">
        <MapContainer center={[48.4647, 35.0462]} zoom={INITIAL_ZOOM} style={{ width: '100%', height: '100%' }} zoomControl={false}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {territories.map((t) => {
            let fillColor = '#3b82f6';
            let color = '#2563eb';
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
            return (
              <Polygon key={t.id} positions={t.polygon} pathOptions={{ color, fillColor, fillOpacity: 0.4, weight: 2 }}>
                <Popup>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{t.title || t.name}</div>
                  <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{t.areaName || t.district}</div>
                  <button
                    onClick={() => {
                      setInitialMinimized(false);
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
          initialMinimized={initialMinimized}
          onClose={() => setSelectedTerritory(null)}
          onRequest={handleRequest}
          requestSent={!!requestSent[selectedTerritory.id]}
        />
      )}
      {isHelpOpen && <HelpModal isOpen={isHelpOpen} onClose={handleCloseHelp} />}
      <BottomSheet
        myTerritories={myTerritories}
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
        onSelectTerritory={(t) => {
          setInitialMinimized(false);
          setSelectedTerritory({ ...t, name: t.title || t.name, district: t.areaName || t.district });
        }}
      />
    </div>
  );
}

