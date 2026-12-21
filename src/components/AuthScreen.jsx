import React, { useState } from 'react';
import { MapPin, Phone, ShieldCheck, Clock, ArrowLeft } from 'lucide-react';
import { sendOtpCode, verifyOtpCode, checkAuthStatus, saveSession } from '../services/api';


const VALID_UA_CODES = new Set(['039','050','063','066','067','068','073','075','077','089','091','092','093','094','095','096','097','098','099']);

function formatUaPhone(raw, prevRaw = '', cursorAtEnd = true) {
  raw = (raw || '').replace(/[^0-9+() -]/g, '');
  const rawDigits = (raw || '').replace(/\D/g, '');
  if (!rawDigits) return '';

  // ???? ???????????? ??????? ????? (?????? ????? ??????) ? ???????? ?????? 38 ??? 380 ? ??????? ???? ?????????
  if (prevRaw && raw.length < prevRaw.length && (rawDigits === '38' || rawDigits === '380' || rawDigits === '3')) {
    return '';
  }

  // ???? ?????? ????? ? ???????? ?????? (?????? ??? ?????????) ? ?? ???????????????, ????? ?????? ?? ??????
  if (!cursorAtEnd) {
    return raw;
  }

  let digits = rawDigits;
  if (digits.startsWith('380')) digits = digits.slice(3);
  else if (digits.startsWith('38')) digits = digits.slice(2);
  else if (digits.startsWith('80')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  digits = digits.slice(0, 9);

  if (!digits.length) return '+38 (0';
  let res = '+38 (0' + digits.slice(0, 2);
  if (digits.length > 2) res += ') ' + digits.slice(2, 5);
  if (digits.length > 5) res += '-' + digits.slice(5, 7);
  if (digits.length > 7) res += '-' + digits.slice(7, 9);
  return res;
}

function validateAuthFields(firstName, lastName, phone) {
  const nameRegex = /^[A-Za-zЀ-ӿІіЇїЄєҐґ'-]{2,30}$/;
  const f = (firstName || '').trim();
  const l = (lastName || '').trim();
  if (!nameRegex.test(f)) return 'Введите корректное имя (только буквы, минимум 2)';
  if (!nameRegex.test(l)) return 'Введите корректную фамилию (только буквы, минимум 2)';
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length !== 12 || !digits.startsWith('380')) return 'Введите полный номер телефона +38 (0XX) XXX-XX-XX';
  const opCode = digits.slice(2, 5);
  const subscriber = digits.slice(5);
  if (!VALID_UA_CODES.has(opCode) || /^(\d)\1{6}$/.test(subscriber)) return 'Проверьте правильность номера телефона';
  return '';
}

export default function AuthScreen({ onAuthenticated }) {
  const [step, setStep] = useState('form'); // 'form' | 'otp' | 'pending'
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validateAuthFields(firstName, lastName, phone);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const res = await sendOtpCode({ firstName, lastName, phone });
      if (res && res.ok) {
        if (res.devCode) {
          setDevCode(res.devCode);
        }
        setStep('otp');
      } else {
        setError('Не удалось отправить код. Попробуйте еще раз.');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!otpCode.trim() || otpCode.length < 4) {
      setError('Введите 4-значный код');
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtpCode({ firstName, lastName, phone, code: otpCode });
      if (res && res.ok) {
        if (res.status === 'pending') {
          const sessionData = { status: 'pending', user: res.user, phone };
          saveSession(sessionData);
          setStep('pending');
        } else if (res.status === 'approved') {
          saveSession(res);
          if (onAuthenticated) {
            onAuthenticated(res);
          }
        } else {
          setError('Неизвестный статус авторизации');
        }
      } else {
        setError('Неверный код подтверждения');
      }
    } catch (err) {
      setError('Ошибка проверки кода');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStatus = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await checkAuthStatus(phone);
      if (res && res.status === 'approved') {
        saveSession(res);
        if (onAuthenticated) {
          onAuthenticated(res);
        }
      } else {
        setError('Ответственный за участки еще не подтвердил заявку. Ожидайте.');
      }
    } catch (err) {
      setError('Ошибка проверки статуса');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToForm = () => {
    setError('');
    setOtpCode('');
    setDevCode('');
    setStep('form');
  };
  return (
    <div style={{ minHeight: '100dvh', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', boxSizing: 'border-box', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: '400px', backgroundColor: '#ffffff', borderRadius: '20px', padding: '24px 20px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Header / Logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '8px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '16px', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)' }}>
            <MapPin size={26} />
          </div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: '800', color: '#0f172a' }}>Карта участков</h1>
          <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
            {step === 'form' && 'Вход только для возвещателей'}
            {step === 'otp' && 'Подтверждение номера'}
            {step === 'pending' && 'Ожидание подтверждения'}
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div style={{ padding: '10px 14px', backgroundColor: '#fef2f2', border: '1px solid #fecdd3', borderRadius: '10px', color: '#991b1b', fontSize: '13.5px', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {/* STEP 1: FORM */}
        {step === 'form' && (
          <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: '700', color: '#334155' }}>Имя</label>
              <input
                type="text"
                placeholder="Введите имя"
                value={firstName}
                onChange={(e) => { const v = e.target.value.replace(/[^A-Za-zЀ-ӿІіЇїЄєҐґ'-]/g, ''); setFirstName(v ? v[0].toUpperCase() + v.slice(1) : ''); }}
                style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '16px', outline: 'none', backgroundColor: '#fff', color: '#0f172a' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: '700', color: '#334155' }}>Фамилия</label>
              <input
                type="text"
                placeholder="Введите фамилию"
                value={lastName}
                onChange={(e) => { const v = e.target.value.replace(/[^A-Za-zЀ-ӿІіЇїЄєҐґ'-]/g, ''); setLastName(v ? v[0].toUpperCase() + v.slice(1) : ''); }}
                style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '16px', outline: 'none', backgroundColor: '#fff', color: '#0f172a' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: '700', color: '#334155' }}>Номер телефона</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Phone size={18} color="#64748b" style={{ position: 'absolute', left: '14px' }} />
                <input
                  type="tel" inputMode="tel"
                  placeholder="+380..."
                  value={phone}
                  onChange={(e) => {
              const el = e.target;
              const atEnd = el.selectionStart === el.value.length;
              setPhone(formatUaPhone(el.value, phone, atEnd));
            }}
            onBlur={() => setPhone((p) => formatUaPhone(p, '', true))}
                  onFocus={(e) => {
                    const el = e.target;
                    setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 280);
                  }}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px 12px 42px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '16px', outline: 'none', backgroundColor: '#fff', color: '#0f172a' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', marginTop: '6px', padding: '14px', borderRadius: '12px', border: 'none', background: loading ? '#94a3b8' : '#2563eb', color: '#fff', fontWeight: '700', fontSize: '15px', cursor: loading ? 'default' : 'pointer', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' }}
            >
              {loading ? 'Отправка...' : 'Получить код в WhatsApp'}
            </button>
          </form>
        )}

        {/* STEP 2: OTP */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ textAlign: 'center', fontSize: '14px', color: '#475569', lineHeight: '1.5' }}>
              Мы отправили 4-значный код в WhatsApp на номер <strong style={{ color: '#0f172a' }}>{phone}</strong>.
              {devCode && (
                <div style={{ marginTop: '8px', fontSize: '12.5px', color: '#64748b', background: '#f1f5f9', padding: '6px 10px', borderRadius: '8px', display: 'inline-block' }}>
                  Демо-режим: код <strong>{devCode}</strong>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="1234"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', padding: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '24px', textAlign: 'center', letterSpacing: '8px', fontWeight: '700', outline: 'none', backgroundColor: '#fff', color: '#0f172a' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '14px', borderRadius: '12px', border: 'none', background: loading ? '#94a3b8' : '#16a34a', color: '#fff', fontWeight: '700', fontSize: '15px', cursor: loading ? 'default' : 'pointer', boxShadow: '0 4px 12px rgba(22, 163, 74, 0.2)' }}
            >
              {loading ? 'Проверка...' : 'Подтвердить'}
            </button>

            <button
              type="button"
              onClick={handleBackToForm}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: 'transparent', border: 'none', color: '#2563eb', fontWeight: '600', fontSize: '14px', cursor: 'pointer', padding: '6px' }}
            >
              <ArrowLeft size={16} /> Изменить номер
            </button>
          </form>
        )}

        {/* STEP 3: PENDING */}
        {step === 'pending' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(217, 119, 6, 0.15)' }}>
              <Clock size={32} />
            </div>

            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>Заявка отправлена</h2>

            <p style={{ margin: 0, fontSize: '14px', color: '#475569', lineHeight: '1.5' }}>
              Ожидайте подтверждения ответственного за участки в WhatsApp. После одобрения вы сразу получите доступ к карте.
            </p>

            <button
              type="button"
              disabled={loading}
              onClick={handleCheckStatus}
              style={{ width: '100%', marginTop: '6px', padding: '14px', borderRadius: '12px', border: 'none', background: loading ? '#94a3b8' : '#2563eb', color: '#fff', fontWeight: '700', fontSize: '15px', cursor: loading ? 'default' : 'pointer', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' }}
            >
              {loading ? 'Проверка...' : 'Проверить статус'}
            </button>

            <button
              type="button"
              onClick={handleBackToForm}
              style={{ background: 'transparent', border: 'none', color: '#64748b', fontSize: '13.5px', cursor: 'pointer', padding: '4px' }}
            >
              Вернуться к форме входа
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

