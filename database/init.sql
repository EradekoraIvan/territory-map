-- ============================================================================
-- SQL-схема базы данных PostgreSQL для проекта «Карта полевых обходов» (territory-map)
-- ============================================================================

-- 1. Таблица сотрудников (users)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(30) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'blocked')),
    role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('member', 'leader')),
    auth_token VARCHAR(255) UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Индексы для пользователей
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- 2. Таблица одноразовых кодов (otp_codes)
CREATE TABLE IF NOT EXISTS otp_codes (
    id SERIAL PRIMARY KEY,
    phone VARCHAR(30) NOT NULL,
    code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otp_codes_phone ON otp_codes(phone);

-- 3. Таблица участков на карте (territories)
CREATE TABLE IF NOT EXISTS territories (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(150) NOT NULL,
    district VARCHAR(150),
    geojson JSONB NOT NULL,
    status VARCHAR(20) DEFAULT 'free' CHECK (status IN ('free', 'stale', 'mine', 'occupied', 'resting')),
    owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    group_member_ids INTEGER[] DEFAULT '{}',
    assigned_at TIMESTAMPTZ,
    due_at TIMESTAMPTZ,
    resting_until TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_territories_status ON territories(status);
CREATE INDEX IF NOT EXISTS idx_territories_owner_id ON territories(owner_id);

-- 4. Таблица личных заметок (private_notes)
CREATE TABLE IF NOT EXISTS private_notes (
    id SERIAL PRIMARY KEY,
    territory_id INTEGER NOT NULL REFERENCES territories(id) ON DELETE CASCADE,
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_private_notes_territory_id ON private_notes(territory_id);

-- 5. Таблица публичных предупреждений/отказов (public_warnings)
CREATE TABLE IF NOT EXISTS public_warnings (
    id SERIAL PRIMARY KEY,
    territory_id INTEGER NOT NULL REFERENCES territories(id) ON DELETE CASCADE,
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    address VARCHAR(255) NOT NULL,
    note TEXT NOT NULL,
    warning_date DATE DEFAULT CURRENT_DATE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_public_warnings_territory_id ON public_warnings(territory_id);

-- 6. Таблица журнала истории и статистики (history_logs)
CREATE TABLE IF NOT EXISTS history_logs (
    id SERIAL PRIMARY KEY,
    territory_id INTEGER REFERENCES territories(id) ON DELETE SET NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(30) NOT NULL, -- 'requested', 'approved', 'returned', 'expired'
    service_year VARCHAR(15) NOT NULL, -- например '2026-2027'
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_history_logs_territory_id ON history_logs(territory_id);
CREATE INDEX IF NOT EXISTS idx_history_logs_user_id ON history_logs(user_id);
