export const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const DEMO_CODE = '1234';
const SESSION_KEY = 'territory_session';

export async function sendOtpCode() {
  // Имитация отправки 4-значного кода в WhatsApp (задержка 400 мс)
  await new Promise((resolve) => setTimeout(resolve, 400));
  return { ok: true, devCode: DEMO_CODE };
}

export async function verifyOtpCode({ firstName, lastName, phone, code }) {
  // Имитация проверки кода
  await new Promise((resolve) => setTimeout(resolve, 500));
  
  if (code !== DEMO_CODE) return { ok: false };
  const cleanPhone = (phone || '').replace(/\D/g, '');
  const isPending = cleanPhone.endsWith('00');

  if (isPending) {
    return {
      ok: true,
      status: 'pending',
      user: {
        id: 'u_new',
        name: `${firstName || ''} ${lastName || ''}`.trim() || 'Возвещатель',
        phone,
      },
    };
  }

  return {
    ok: true,
    status: 'approved',
    token: 'demo-token-' + Date.now(),
    user: {
      id: 'u_1',
      name: `${firstName || ''} ${lastName || ''}`.trim() || 'Возвещатель',
      role: 'member',
      phone,
    },
  };
}

export async function checkAuthStatus(phone) {
  // Имитация проверки статуса заявки у ответственного за участки
  await new Promise((resolve) => setTimeout(resolve, 400));
  return {
    status: 'approved',
    token: 'demo-token-' + Date.now(),
    user: {
      id: 'u_new',
      name: 'Возвещатель',
      role: 'member',
      phone,
    },
  };
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading session from localStorage', e);
    return null;
  }
}

export function saveSession(data) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Error saving session to localStorage', e);
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (e) {
    console.error('Error clearing session from localStorage', e);
  }
}
