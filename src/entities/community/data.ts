import { Topic } from './types'

export const communityTopics: Topic[] = [
  {
    id: '1',
    title: 'Как улучшить точность модели для предсказания цен?',
    content: `Приветствую всех! Я работаю над моделью для предсказания цен на акции и столкнулся с проблемой низкой точности. Моя текущая модель показывает точность около 65%, что явно недостаточно для реальной торговли.

## Что я уже попробовал:

- Feature engineering с техническими индикаторами (RSI, MACD, Bollinger Bands)
- Различные алгоритмы: Random Forest, XGBoost, LSTM
- Нормализацию и стандартизацию данных
- Увеличение размера обучающей выборки

## Проблемы:

Основная проблема в том, что модель хорошо работает на исторических данных, но плохо обобщается на новые данные. Это классическая проблема переобучения.

Хотел бы узнать опыт коллег:
- Какие фичи оказались наиболее полезными?
- Как вы боретесь с переобучением?
- Есть ли какие-то специфические техники для финансовых данных?

Буду благодарен за любые советы и рекомендации!`,
    author: 'Алексей Петров',
    replies: 12,
    views: 245,
    upvotes: 24,
    downvotes: 2,
    lastActivity: '2 часа назад',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    category: 'ML',
    tags: ['ML', 'Trading', 'Forecasting'],
  },
  {
    id: '2',
    title: 'Лучшие практики работы с большими датасетами',
    content: `Делимся опытом работы с большими объемами данных в соревнованиях.

## Проблемы при работе с большими датасетами:

- Нехватка памяти при загрузке всего датасета
- Медленная обработка данных
- Сложность отладки на полном объеме

## Решения:

### 1. Chunking и Streaming
Используйте pandas.read_csv() с параметром chunksize для обработки данных порциями.

### 2. Оптимизация типов данных
Преобразуйте float64 в float32, int64 в int32 где возможно. Это может сократить использование памяти в 2 раза.

### 3. Использование Dask или Polars
Эти библиотеки позволяют работать с данными, которые не помещаются в память.

### 4. Filterация на раннем этапе
Удаляйте ненужные колонки и строки как можно раньше в пайплайне.

Какие еще техники используете вы?`,
    author: 'Мария Сидорова',
    replies: 8,
    views: 189,
    upvotes: 18,
    downvotes: 1,
    lastActivity: '5 часов назад',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    category: 'Data',
    tags: ['Data Engineering', 'Python', 'Performance'],
  },
  {
    id: '3',
    title: 'Вопрос по оценке модели в соревновании',
    content: `Привет! У меня вопрос по метрике оценки в текущем соревновании.

Используется метрика Sharpe Ratio, но я не совсем понимаю, как правильно интерпретировать результаты.

## Что я знаю:

Sharpe Ratio = (Mean Return - Risk Free Rate) / Standard Deviation

Чем выше значение, тем лучше модель с учетом риска.

## Вопросы:

1. Какое значение Sharpe Ratio считается хорошим для алгоритмической торговли?
2. Как правильно разделить данные на train/validation/test для временных рядов?
3. Нужно ли учитывать транзакционные издержки при расчете?

Буду рад услышать ваше мнение и опыт!`,
    author: 'Дмитрий Козлов',
    replies: 5,
    views: 156,
    upvotes: 12,
    downvotes: 0,
    lastActivity: '1 день назад',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    category: 'ML',
    tags: ['Metrics', 'Evaluation', 'Competition'],
  },
]

// Получаем темы из localStorage и объединяем с дефолтными
function getStoredTopics(): Topic[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem('community_topics')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading topics from localStorage:', error)
  }
  
  return []
}

// Инициализируем localStorage с дефолтными темами при первом запуске
function initializeTopics() {
  if (typeof window === 'undefined') return
  
  try {
    const stored = localStorage.getItem('community_topics')
    if (!stored) {
      localStorage.setItem('community_topics', JSON.stringify(communityTopics))
    }
  } catch (error) {
    console.error('Error initializing topics:', error)
  }
}

// Инициализируем при загрузке модуля (только в браузере)
if (typeof window !== 'undefined') {
  initializeTopics()
}

export function getTopicById(id: string): Topic | undefined {
  const allTopics = getAllTopics()
  return allTopics.find((topic) => topic.id === id)
}

export function getAllTopics(): Topic[] {
  // Объединяем дефолтные темы с сохраненными
  // Сохраненные темы имеют приоритет (они новее)
  const storedTopics = getStoredTopics()
  const defaultTopicIds = new Set(communityTopics.map(t => t.id))
  
  // Filterуем сохраненные темы, чтобы не было дубликатов с дефолтными
  const newStoredTopics = storedTopics.filter(t => !defaultTopicIds.has(t.id))
  
  // Возвращаем сначала сохраненные (новые), потом дефолтные
  return [...newStoredTopics, ...communityTopics]
}
