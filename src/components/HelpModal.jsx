import React, { useState } from 'react';
import { X, Map, ChevronDown, Layers, LocateFixed, LogOut, HelpCircle, Volume2, VolumeX } from 'lucide-react';
import { isSoundEnabled, setSoundEnabled, playGlassTap } from '../services/sound';

export default function HelpModal({ isOpen, onClose }) {
  const [showButtonsInfo, setShowButtonsInfo] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  if (isOpen === false) return null;

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.62)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px', zIndex: 1200 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: 'rgba(255, 255, 255, 0.97)', borderRadius: '20px', border: '1px solid #e2e8f0', color: '#0f172a', width: '100%', maxWidth: '460px', maxHeight: '88dvh', overflowY: 'auto', padding: '18px', boxShadow: '0 22px 40px -8px rgba(15, 23, 42, 0.32)', fontSize: '14px', lineHeight: '1.45' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', color: '#1e1b4b' }}>
            <Map size={19} color="#583c87" style={{ flexShrink: 0 }} />
            <span>Как пользоваться картой</span>
          </h3>
          <button type="button" onClick={onClose} style={{ background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569' }}>
            <X size={17} />
          </button>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#583c87', marginBottom: '8px' }}>
            Цвета участков на карте
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
            <div style={{ padding: '8px 11px', borderRadius: '10px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderLeft: '4px solid #22c55e' }}>
              <strong style={{ color: '#15803d' }}>Зелёный — твой участок</strong> (или где ты в группе). Виден только вашей группе.
            </div>
            <div style={{ padding: '8px 11px', borderRadius: '10px', background: '#eff6ff', border: '1px solid #bfdbfe', borderLeft: '4px solid #3b82f6' }}>
              <strong style={{ color: '#1d4ed8' }}>Голубой — свободен</strong>. Можно нажать и запросить для обхода.
            </div>
            <div style={{ padding: '8px 11px', borderRadius: '10px', background: '#fffbeb', border: '1px solid #fde68a', borderLeft: '4px solid #f59e0b' }}>
              <strong style={{ color: '#b45309' }}>Жёлтый — срочный</strong> (давно не обходили). Берите в первую очередь!
            </div>
            <div style={{ padding: '8px 11px', borderRadius: '10px', background: '#fef2f2', border: '1px solid #fecaca', borderLeft: '4px solid #ef4444' }}>
              <strong style={{ color: '#b91c1c' }}>Красный — занят или отдыхает</strong> (6 мес. после обхода).
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#334155', marginBottom: '8px' }}>
            Порядок работы
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px', color: '#1e293b' }}>
            <div><strong>1. Запрос:</strong> нажми на голубой или жёлтый участок → <strong>«Запросить участок»</strong>. После одобрения ответственным за участки он станет зелёным.</div>
            <div><strong>2. На участке:</strong> веди <strong>Заметки</strong> (для своей группы), отмечай <strong>Грубые отказы</strong> (сохраняются навсегда) и добавляй напарников в <strong>Группу</strong>.</div>
            <div><strong>3. Сдача:</strong> когда закончил обход — нажми <strong>«Сдать участок»</strong>.</div>
          </div>
        </div>

        <div style={{ marginBottom: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#ffffff', overflow: 'hidden' }}>
          <button type="button" onClick={() => setShowButtonsInfo((v) => !v)} style={{ width: '100%', padding: '9px 12px', background: '#f8fafc', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '13px', fontWeight: '700', color: '#475569' }}>
            <span>Что означают кнопки на экране?</span>
            <ChevronDown size={16} style={{ transform: showButtonsInfo ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
          </button>
          {showButtonsInfo && (
            <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '13px', color: '#334155', borderTop: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><HelpCircle size={15} color="#583c87" /> <span><strong>?</strong> — открыть эту памятку в любой момент.</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Layers size={15} color="#583c87" /> <span><strong>Слои</strong> — переключить обычную карту и спутник.</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><LocateFixed size={15} color="#583c87" /> <span><strong>Прицел</strong> — показать, где ты сейчас на карте.</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><LogOut size={15} color="#583c87" /> <span><strong>Выход</strong> — выйти из аккаунта (слева сверху).</span></div>
            </div>
          )}
        </div>

        <div style={{ marginBottom: '12px', padding: '9px 12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: '700', color: '#334155' }}>
            {soundOn ? <Volume2 size={17} color="#583c87" /> : <VolumeX size={17} color="#94a3b8" />}
            <span>Звук нажатий</span>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              setSoundEnabled(next);
              if (next) playGlassTap();
            }}
            style={{
              padding: '5px 12px',
              borderRadius: '999px',
              border: 'none',
              background: soundOn ? '#583c87' : '#cbd5e1',
              color: '#ffffff',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            {soundOn ? 'Вкл' : 'Выкл'}
          </button>
        </div>

        <button type="button" onClick={onClose} className="glass-btn-active" style={{ width: '100%', padding: '12px', borderRadius: '12px', border: 'none', color: '#fff', fontWeight: '700', fontSize: '15px', cursor: 'pointer' }}>
          Понятно, к карте!
        </button>
      </div>
    </div>
  );
}
