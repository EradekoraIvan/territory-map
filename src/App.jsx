import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polygon, Popup, useMapEvents, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { INITIAL_TERRITORIES } from './territoriesData';
import HelpModal from './components/HelpModal';
import BottomSheet from './components/BottomSheet';
import TerritoryModal from './components/TerritoryModal';
import AuthScreen from './components/AuthScreen';
import { getStoredSession, clearSession } from './services/api';
import { LogOut, LocateFixed, Layers } from 'lucide-react';
import './App.css';

function MapAutoFocus({ territories, isReady, flyToTarget, onArrived }) {
  const map = useMap();
  const didFly = useRef(false);

  useEffect(() => {
    if (!isReady || didFly.current || !territories?.length) return;

    const mine = territories.filter(t => t.status === 'mine' && (t.polygon || t.coords)?.length);
    const target = mine.length > 0 ? mine : territories.filter(t => (t.polygon || t.coords)?.length);
    if (!target.length) return;

    const timer = setTimeout(() => {
      didFly.current = true;
      map.invalidateSize();
      if (mine.length > 0) {
        const bounds = L.latLngBounds(mine.flatMap(t => (t.polygon || t.coords)));
        map.flyToBounds(bounds, {
          padding: [50, 50],
          maxZoom: 16,
          duration: 0.9
        });
      }
      if (onArrived) {
        setTimeout(() => onArrived(), 950);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [isReady, territories, map, onArrived]);

  useEffect(() => {
    if (!flyToTarget) return;
    if (flyToTarget.territory) {
      const pts = flyToTarget.territory.polygon || flyToTarget.territory.coords;
      if (pts?.length) {
        map.flyToBounds(L.latLngBounds(pts), { padding: [50, 50], maxZoom: 16, duration: 0.9 });
      }
    } else if (flyToTarget.coords) {
      map.flyTo(flyToTarget.coords, 16, { duration: 0.9 });
    }
  }, [flyToTarget, map]);

  return null;
}

function AutoClosePopup() {
  const map = useMapEvents({
    dragstart: () => {
      map.closePopup();
    },
  });
  return null;
}
export default function App() {
  const [session, setSession] = useState(getStoredSession);
  if (!session?.token) {
    return (
      <AuthScreen
        pendingPhone={session?.status === 'pending' ? session.phone : undefined}
        onAuthenticated={(data) => {
          localStorage.removeItem('rules_seen');
          setSession(data);
        }}
      />
    );
  }
  return <SessionMap onLogout={() => {
    clearSession();
    setSession(null);
  }} />;
}

function SessionMap({ onLogout }) {
  const [workById, setWorkById] = useState({});
  const geoTimer = useRef(null);
  const showGeoError = (msg) => {
    clearTimeout(geoTimer.current);
    setGeoToast(msg);
    geoTimer.current = setTimeout(() => setGeoToast(''), 4000);
  };
  const [userPos, setUserPos] = useState(null);
  const [geoToast, setGeoToast] = useState('');
  const [mapStyle, setMapStyle] = useState('scheme');
  const [flyToTarget, setFlyToTarget] = useState(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [isCameraArrived, setIsCameraArrived] = useState(false);
  const [territories, setTerritories] = useState(INITIAL_TERRITORIES);
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  const [isHelpOpen, setIsHelpOpen] = useState(() => !localStorage.getItem('rules_seen'));
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [requestSent, setRequestSent] = useState({});
  const [showTapHint, setShowTapHint] = useState(false);

  useEffect(() => {
    if (!navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
      (err) => console.error(err),
      { enableHighAccuracy: true }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const closeMapPopup = () => {
    const closeBtn = document.querySelector('.leaflet-popup-close-button');
    if (closeBtn) closeBtn.click();
  };

  useEffect(() => () => clearTimeout(geoTimer.current), []);

  const handleCloseHelp = () => {
    localStorage.setItem('rules_seen', 'true');
    setIsHelpOpen(false);
    setShowTapHint(true);
  };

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
    setWorkById((prev) => ({ ...prev, [id]: { refusals: prev[id]?.refusals || [] } }));
    setTerritories((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: 'resting', until: null }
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
        className="top-glass-circle-btn"
        onClick={(e) => {
          e.stopPropagation();
          if (userPos) setFlyToTarget({ coords: userPos, ts: Date.now() });
          if (!navigator.geolocation) {
            showGeoError("Браузер не поддерживает геолокацию");
          } else {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                clearTimeout(geoTimer.current);
                setGeoToast('');
                const c = [pos.coords.latitude, pos.coords.longitude];
                setUserPos(c);
                setFlyToTarget({ coords: c, ts: Date.now() });
              },
              (err) => {
                if (!userPos) {
                  const msg = err.code === 1
                    ? 'Доступ к геопозиции закрыт. Разрешите его в настройках браузера или телефона'
                    : 'Не удалось определить локацию. Попробуйте ещё раз';
                  showGeoError(msg);
                }
              },
              { enableHighAccuracy: false, timeout: 10000, maximumAge: 15000 }
            );
          }
        }}
        style={{ position: 'fixed', top: '124px', right: '16px', zIndex: 1050, width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(248, 247, 252, 0.82)', backdropFilter: 'blur(12px) saturate(140%)', WebkitBackdropFilter: 'blur(12px) saturate(140%)', border: '1px solid rgba(255, 255, 255, 0.85)', boxShadow: '0 4px 14px rgba(88, 60, 135, 0.22)', color: '#583c87', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}
      >
        <LocateFixed size={20} strokeWidth={2.2} />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onLogout();
        }}
        title="Выйти"
        style={{ position: 'fixed', top: '16px', left: '16px', zIndex: 1100, pointerEvents: 'auto', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(248, 247, 252, 0.82)', backdropFilter: 'blur(12px) saturate(140%)', WebkitBackdropFilter: 'blur(12px) saturate(140%)', border: '1px solid rgba(255, 255, 255, 0.85)', boxShadow: '0 4px 14px rgba(88, 60, 135, 0.22)', color: '#583c87', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}
      >
        <LogOut size={18} strokeWidth={2.2} />
      </button>
      <button
        className="top-glass-circle-btn"
        onClick={() => setIsHelpOpen(true)}
        title="Инструкция"
        style={{ position: 'fixed', top: '16px', right: '16px', zIndex: 1050, width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(248, 247, 252, 0.82)', backdropFilter: 'blur(12px) saturate(140%)', WebkitBackdropFilter: 'blur(12px) saturate(140%)', border: '1px solid rgba(255, 255, 255, 0.85)', boxShadow: '0 4px 14px rgba(88, 60, 135, 0.22)', color: '#583c87', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}
      >
        <span style={{ fontSize: '19px', fontWeight: '800', lineHeight: 1 }}>?</span>
      </button>

      <button
        type="button"
        className="top-glass-circle-btn"
        onClick={() => setMapStyle((prev) => (prev === 'scheme' ? 'satellite' : 'scheme'))}
        title="Слой карты: схема / спутник"
        style={{ position: 'fixed', top: '70px', right: '16px', zIndex: 1050, cursor: 'pointer' }}
      >
        <Layers size={19} strokeWidth={2.2} />
      </button>
      {geoToast && (
        <div
          onClick={() => setGeoToast('')}
          style={{
            position: 'fixed',
            top: '72px',
            left: '50%',
            transform: 'translateX(-50%)',
            maxWidth: '300px',
            width: 'calc(100% - 140px)',
            padding: '10px 14px',
            borderRadius: '14px',
            background: 'rgba(248, 247, 252, 0.92)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '1px solid rgba(255, 255, 255, 0.95)',
            boxShadow: '0 8px 24px rgba(46, 16, 101, 0.22)',
            color: '#1e1b4b',
            fontSize: '12.5px',
            fontWeight: '600',
            lineHeight: '1.35',
            textAlign: 'center',
            zIndex: 1150,
            cursor: 'pointer'
          }}
        >
          {geoToast}
        </div>
      )}
      <div className="map-wrapper">
        <MapContainer center={[48.4945, 32.2625]} zoom={14} style={{ width: '100%', height: '100%' }} zoomControl={false} whenReady={() => setIsMapReady(true)}>
          {mapStyle === 'scheme' ? (
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              updateWhenZooming={true}
              keepBuffer={4}
            />
          ) : (
            <>
              <TileLayer
                attribution='&copy; Esri World Imagery'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                updateWhenZooming={true}
                keepBuffer={4}
              />
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png"
                opacity={0.95}
              />
            </>
          )}
          <AutoClosePopup />
          <MapAutoFocus territories={territories} isReady={isMapReady && !isHelpOpen && !showTapHint} flyToTarget={flyToTarget} onArrived={() => setIsCameraArrived(true)} />
          {userPos && (
            <Marker position={userPos} zIndexOffset={1000} icon={L.divIcon({ className: 'gps-sonar-box', html: '<div class="gps-sonar-dot"></div><div class="gps-sonar-ring"></div>', iconSize: [34, 34], iconAnchor: [17, 17] })} />
          )}
          {territories.map((t) => {
            let fillColor = '#3b82f6';
            let color = '#2563eb';
            let className = '';
            if (t.status === 'stale') {
              fillColor = '#f59e0b';
              color = '#d97706';
              if (isCameraArrived) className = 'pulse-stale-init';
            } else if (t.status === 'occupied' || t.status === 'resting') {
              fillColor = '#ef4444';
              color = '#dc2626';
            } else if (t.status === 'mine') {
              fillColor = '#22c55e';
              color = '#16a34a';
              if (isCameraArrived) className = 'pulse-mine-init';
            }
            return (
              <Polygon key={`${t.id}-${isCameraArrived ? 'pulse' : 'idle'}`} positions={t.polygon} pathOptions={{ color, fillColor, fillOpacity: 0.38, weight: 1.5 }} className={className}>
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
          key={selectedTerritory.id}
          territory={selectedTerritory}
          work={workById[selectedTerritory.id]}
          setWorkById={setWorkById}
          onClose={() => setSelectedTerritory(null)}
          onRequest={handleRequest}
          onReturnTerritory={handleReturnTerritory}
          requestSent={!!requestSent[selectedTerritory.id]}
          myCount={myTerritories.length}
          onSwitchTerritory={handleNextTerritory}
          onFocusTerritory={(t) => setFlyToTarget({ territory: t, ts: Date.now() })}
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

