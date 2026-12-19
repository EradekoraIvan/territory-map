export const INITIAL_CENTER = [48.4680, 35.0350];
export const INITIAL_ZOOM = 15;

export const INITIAL_TERRITORIES = [
  {
    id: 101,
    title: 'Участок №101',
    status: 'mine',
    color: '#16a34a',
    fillColor: '#22c55e',
    polygon: [
      [48.4715, 35.0305],
      [48.4735, 35.0380],
      [48.4710, 35.0410],
      [48.4690, 35.0335]
    ],
    areaName: 'пр. Дмитрия Яворницкого (северная сторона)',
    lastVisit: '10.01.2027',
    addresses: 140,
    assignedUntil: '15.06.2027'
  },
  {
    id: 102,
    title: 'Участок №102',
    status: 'stale',
    color: '#d97706',
    fillColor: '#f59e0b',
    polygon: [
      [48.4690, 35.0415],
      [48.4715, 35.0490],
      [48.4675, 35.0515],
      [48.4650, 35.0440]
    ],
    areaName: 'ул. Воскресенская / ул. Короленко',
    lastVisit: '15.10.2026 (более 4 мес.)',
    addresses: 165
  },
  {
    id: 103,
    title: 'Участок №103',
    status: 'occupied',
    color: '#dc2626',
    fillColor: '#ef4444',
    polygon: [
      [48.4655, 35.0220],
      [48.4690, 35.0280],
      [48.4660, 35.0315],
      [48.4625, 35.0255]
    ],
    areaName: 'ул. Старокозацкая / ул. Фабра',
    occupiedUntil: '15.03.2027',
    refusals: [
      { id: 1, address: 'ул. Старокозацкая, 14, кв. 8', note: 'Категорический отказ, не беспокоить', date: '22.01.2027' },
      { id: 2, address: 'пр. Яворницкого, 72, кв. 19', note: 'Грубый ответ при звонке', date: '05.02.2027' }
    ]
  },
  {
    id: 104,
    title: 'Участок №104',
    status: 'mine',
    color: '#16a34a',
    fillColor: '#22c55e',
    polygon: [
      [48.4670, 35.0325],
      [48.4685, 35.0395],
      [48.4645, 35.0415],
      [48.4630, 35.0345]
    ],
    areaName: 'Парк Глобы / ул. Старокозацкая',
    addresses: 180,
    assignedUntil: '01.05.2027'
  },
  {
    id: 105,
    title: 'Участок №105',
    status: 'resting',
    color: '#dc2626',
    fillColor: '#ef4444',
    polygon: [
      [48.4610, 35.0270],
      [48.4635, 35.0335],
      [48.4595, 35.0360],
      [48.4570, 35.0295]
    ],
    areaName: 'ул. Святослава Хороброго',
    restingUntil: '10.05.2027'
  }
];
