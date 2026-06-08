import { Stream } from './types'

// Данные стримов
const streams: Stream[] = [
  {
    id: 'stream-1',
    title: 'Алготрейдинг с нуля: создание первой стратегии',
    description: 'Практический стрим по созданию торговой стратегии на Python. Разберем основы, напишем код и протестируем на исторических данных.',
    shortDescription: 'Практический стрим по созданию торговой стратегии на Python',
    category: 'Trading',
    status: 'recorded',
    streamUrl: 'https://www.youtube.com/watch?v=example1',
    thumbnailUrl: '/streams/algotrading-basics.jpg',
    author: 'Иван Трейдер',
    authorAvatar: '/avatars/ivan-trader.jpg',
    viewCount: 15234,
    likeCount: 892,
    startDate: '2024-01-15T18:00:00Z',
    endDate: '2024-01-15T20:30:00Z',
    duration: '2:30:00',
    tags: ['алготрейдинг', 'Python', 'стратегии', 'Acme Exchange', 'бэктестинг'],
    isLive: false,
  },
  {
    id: 'stream-2',
    title: 'ML для трейдинга: предсказание цен',
    description: 'Создаем модель машинного обучения для прогнозирования цен акций. Используем LSTM, XGBoost и другие алгоритмы.',
    shortDescription: 'Создание ML-модели для прогнозирования цен акций',
    category: 'Data Science',
    status: 'upcoming',
    scheduledDate: '2026-03-05T19:00:00Z',
    thumbnailUrl: '/streams/ml-trading.jpg',
    author: 'Алексей ML',
    authorAvatar: '/avatars/alexey-ml.jpg',
    viewCount: 0,
    tags: ['машинное обучение', 'LSTM', 'XGBoost', 'трейдинг', 'Python'],
    isLive: false,
  },
]

export function getAllStreams(): Stream[] {
  return streams
}

export function getStreamById(id: string): Stream | undefined {
  return streams.find(stream => stream.id === id)
}

export function getStreamsByCategory(category: Stream['category']): Stream[] {
  return streams.filter(stream => stream.category === category)
}

export function getLiveStreams(): Stream[] {
  return streams.filter(stream => stream.status === 'live' || stream.isLive)
}

export function getUpcomingStreams(): Stream[] {
  return streams.filter(stream => stream.status === 'upcoming')
}

export function getRecordedStreams(): Stream[] {
  return streams.filter(stream => stream.status === 'recorded')
}
