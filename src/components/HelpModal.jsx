import React from 'react';
import { X, Map } from 'lucide-react';
export default function HelpModal({ isOpen, onClose }) {
  if (isOpen === false) return null;
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 1200 }}>
      <div onClick={(e) => e.stopPropagation()} className="modal-card glass-sheet" style={{ overflow: 'hidden', borderRadius: '18px', color: '#0f172a', width: '100%', maxWidth: '460px', maxHeight: '88vh', overflowY: 'auto', padding: '20px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25)', fontSize: '14.5px', lineHeight: '1.5' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1.5px solid #ffffff', paddingBottom: '10px' }}>
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Map size={18} color="#583c87" style={{ flexShrink: 0 }} /> <span>Как пользоваться картой?</span>
          </h3>
          <button onClick={onClose} aria-label="Закрыть" style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569', flexShrink: 0, marginRight: '-6px', marginTop: '-4px' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <p style={{ fontWeight: '700', margin: '0 0 8px 0', color: '#1e293b' }}>Что значат цвета:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div>🟢 <strong>Зелёный</strong> — это твой активный участок (или участок, куда тебя добавили в группу). Виден зелёным только тебе и твоим напарникам!</div>
            <div>🔵 <strong>Голубой</strong> — участок полностью свободен, ждёт тебя!</div>
            <div>🟡 <strong>Жёлтый</strong> — горячий пирожок! Самый залежавшийся участок. Бери скорее! Ну давай, возьми жёлтенький)) 😊</div>
            <div>🔴 <strong>Красный</strong> — участок занят другим или пока отдыхает (6 месяцев после обхода). Доступ к записям по нему закрыт.</div>
          </div>
        </div>
        <div style={{ marginBottom: '16px', padding: '14px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <p style={{ fontWeight: '800', margin: '0 0 10px 0', fontSize: '15px' }}>🎯 ТВОИ ДЕЙСТВИЯ:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
            <div>
              <strong>1️⃣ Выбрал участок?</strong>
              <br />Нажми на свободный участок и жми <strong>«Запросить участок»</strong> — заявка сразу уйдёт ответственному. Дождись подтверждения в WhatsApp, и только тогда участок станет твоим (зелёным). Самовольный захват запрещён!))
            </div>
            <div>
              <strong>2️⃣ Работаешь на участке (кнопка «Мои участки» внизу):</strong>
              <br />• <strong>Личные заметки</strong> — записывай для себя и группы, где никого не застал или где просили зайти позже (видны только вашей команде и очищаются при сдаче).
              <br />• <strong>🚨 Грубый отказ</strong> — обязательно отмечай адрес, короткую заметку и дату, где просили больше не приходить. Эти записи остаются для следующих ребят!
              <br />• <strong>👥 Группа</strong> — идёте вдвоём или командой? Добавь напарников из списка, и у них этот участок тоже станет зелёным с общими рабочими заметками.
            </div>
            <div>
              <strong>3️⃣ Завершил обход?</strong>
              <br />🎉 Ты справился! Молодец! Сообщи ответственному, чтобы он закрыл участок и отправил его на отдых.
            </div>
          </div>
        </div>
        <button onClick={onClose} className="glass-btn-active" style={{ width: '100%', padding: '13px', borderRadius: '12px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: '700', fontSize: '15px', cursor: 'pointer' }}>
          Понятно, к карте!
        </button>
      </div>
    </div>
  );
}

