# ПАСПОРТ ПРОЕКТА: territory-map

## Статус
UI-прототип карты обхода участков успешно реализован, добавлена авторизация сотрудников через `AuthScreen`, управление сессиями (`api.js`) и кнопка выхода. Проект успешно собирается (`npm.cmd run build`).

## Инфраструктура
- **Рабочая директория**: `d:\automation\n8n-workspace\territory-map`
- **Проект**: `territory-map` (React + Vite, JavaScript)
- **Установленные библиотеки**: `react`, `react-dom`, `leaflet`, `react-leaflet`, `lucide-react`

## Выполнено
- Подключены стили Leaflet (`import 'leaflet/dist/leaflet.css';`) в `src/main.jsx`.
- Созданы компоненты `HelpModal`, `BottomSheet`, `TerritoryModal`, `AuthScreen`, `api.js` и файл `territoriesData.js`.
- Интегрирован `AuthScreen` и проверка сессии (`getStoredSession`, `clearSession`) в `src/App.jsx`.
- Добавлена кнопка выхода (`LogOut`) рядом со справкой (`?`) в правом верхнем углу карты.
- Реализована интерактивная полноэкранная карта с центром в Днепре с 5 полигонами участков.
- Реализована нижняя выезжающая плашка «Мои участки».
- Обновлен мета-тег `viewport` в `index.html` для корректной работы мобильной клавиатуры.

## Следующий шаг
- Подготовка к интеграции с бэкендом n8n / API для сохранения заметок и управления статусами участков.

