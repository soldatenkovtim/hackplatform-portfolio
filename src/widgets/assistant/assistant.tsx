'use client'

import { useState, useRef, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { MessageCircle, X, Send, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { getAllCourses } from '@/entities/course/data'
import { getAllDatasets } from '@/entities/dataset/data'
import { blogPosts } from '@/entities/blog/data'
import type { Course } from '@/entities/course/types'
import type { Dataset } from '@/entities/dataset/types'
import type { BlogPost } from '@/entities/blog/types'
import { competitionThemeLabels, competitionLevelLabels } from '@/entities/competition/lib/theme'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { formatNumber } from '@/shared/lib/utils'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface Message {
  id: string
  text: string | React.ReactNode
  isUser: boolean
  timestamp: Date
}

interface GuestInfo {
  name: string
  phone: string
}

interface FAQItem {
  question: string
  answer: string | React.ReactNode
  keywords: string[] // ключевые слова для поиска
}

// Вспомогательная функция для создания ссылок в тексте (объявлена до использования)
const createLink = (href: string, text: string) => (
  <Link href={href} className="text-primary hover:underline font-medium">
    {text}
  </Link>
)

// FAQ данные с ключевыми словами для поиска
const faqData: FAQItem[] = [
  {
    question: 'Who is this platform for?',
    answer: 'The Collab platform is built for anyone who wants to grow in data and machine learning. It suits students looking for hands-on experience, developers who want to expand their skills in ML and Data Science, and top industry experts who want to share expertise and discover talent.',
    keywords: ['who', 'audience', 'users', 'students', 'developers', 'specialists', 'platform', 'ml', 'data science', 'machine learning', 'data', 'for whom'],
  },
  {
    question: 'How do I join a competition?',
    answer: 'To take part in competitions, you need to sign up on the platform. After registration, you can browse available challenges, choose competitions that interest you, and submit applications to participate. Each competition has its own rules and deadlines listed on the challenge page.',
    keywords: ['join', 'participate', 'competition', 'competitions', 'championship', 'registration', 'register', 'how to join', 'apply', 'application', 'challenge', 'challenges', 'hackathon', 'contest'],
  },
  {
    question: 'What rewards can I earn for participating?',
    answer: 'Participants can win cash prizes from $500 to $5,000 for the best solutions. Top performers also get the chance to interview with leading investment funds and financial companies, plus industry expert recommendations for career growth.',
    keywords: ['rewards', 'prizes', 'prize', 'reward', 'money', 'interview', 'career', 'what to get', 'get', 'fund', 'financial companies', 'recommendations'],
  },
  {
    question: 'How do I become a championship partner?',
    answer: (
      <>
        If you represent a company and want to host a championship on our platform, contact us through the {createLink('/partners#partnership', 'contact form')}. We will discuss partnership terms, prize pools, and help you run a competition that attracts talented specialists and lets you test your products.
      </>
    ),
    keywords: ['partner', 'partnership', 'organize', 'championship', 'company', 'cooperation', 'prize pool', 'become partner', 'how to become partner', 'host', 'run competition'],
  },
  {
    question: 'Who can I ask questions?',
    answer: 'You can reach us through the contact form on the site, by email, or through support. Our team is always ready to help with any questions about the platform, competitions, or technical issues.',
    keywords: ['questions', 'ask', 'support', 'help', 'contact', 'contacts', 'email', 'feedback', 'problem', 'problems'],
  },
  {
    question: 'Where can I view my profile?',
    answer: (
      <>
        You can view your profile in the {createLink('/profile', 'Profile')} section. There you will find information about your achievements, competition participation, courses, and other statistics.
      </>
    ),
    keywords: ['profile', 'my profile', 'account', 'profile page', 'user profile'],
  },
  {
    question: 'Where is the participant leaderboard?',
    answer: (
      <>
        The participant leaderboard is available in the {createLink('/rating', 'Rating')} section. There you can see top platform participants across various metrics.
      </>
    ),
    keywords: ['rating', 'top', 'leaders', 'best participants', 'leaderboard', 'leader board'],
  },
  {
    question: 'Is there a blog or articles on the platform?',
    answer: (
      <>
        Yes, the platform has a blog with useful articles on machine learning, finance, careers, and other topics. You can find it in the {createLink('/blog', 'Blog')} section.
      </>
    ),
    keywords: ['blog', 'articles', 'publications', 'materials', 'news', 'posts'],
  },
  {
    question: 'How do I find the community or groups?',
    answer: (
      <>
        Bug bounty programs are available in the {createLink('/bugbounty', 'Bug Bounty')} section. There you can explore active programs and submit a vulnerability report.
      </>
    ),
    keywords: ['community', 'groups', 'forum', 'discussions', 'social network', 'participants'],
  },
  {
    question: 'Where are profile settings?',
    answer: (
      <>
        Profile settings are available in the {createLink('/settings', 'Settings')} section. There you can change personal details, privacy settings, and other account options.
      </>
    ),
    keywords: ['settings', 'parameters', 'configuration', 'edit profile', 'account settings'],
  },
  {
    question: 'How do I view my progress?',
    answer: (
      <>
        Your progress across courses and competitions is available in the {createLink('/progress', 'Progress')} section. There you can track your achievements and learning results.
      </>
    ),
    keywords: ['progress', 'achievements', 'results', 'statistics', 'my results', 'successes'],
  },
]

// Функция для конвертации React.ReactNode в строку
const reactNodeToString = (node: React.ReactNode): string => {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) {
    return node.map(reactNodeToString).join(' ')
  }
  if (node && typeof node === 'object' && 'props' in node) {
    if (node.props.children) {
      return reactNodeToString(node.props.children)
    }
  }
  return ''
}

// Функция поиска ответа по FAQ
const findFAQAnswer = (question: string): string | React.ReactNode | null => {
  const normalizedQuestion = question.toLowerCase().trim()
  
  // Если вопрос слишком короткий, не ищем
  if (normalizedQuestion.length < 2) {
    return null
  }

  // Удаляем знаки препинания для лучшего поиска
  const cleanQuestion = normalizedQuestion.replace(/[.,!?;:]/g, ' ')
  const questionWords = cleanQuestion.split(/\s+/).filter(w => w.length > 1) // Уменьшor минимальную длину до 1

  // Подсчитываем совпадения ключевых слов для каждого FAQ
  const scores = faqData.map((faq) => {
    let score = 0
    
    // Проверяем совпадения в ключевых словах
    faq.keywords.forEach((keyword) => {
      const keywordLower = keyword.toLowerCase()
      const keywordWords = keywordLower.split(/\s+/)
      
      // Точное совпадение всей фразы ключевого слова (высокий приоритет)
      if (normalizedQuestion.includes(keywordLower)) {
        score += 5 // Увеличor вес
      }
      
      // Совпадение отдельных слов ключевого слова
      keywordWords.forEach((kw) => {
        if (kw.length > 1 && normalizedQuestion.includes(kw)) {
          score += 3 // Увеличor вес
        }
      })
      
      // Частичное совпадение слов вопроса с ключевыми словами
      questionWords.forEach((word) => {
        if (word.length > 1) {
          if (keywordLower.includes(word)) {
            score += 2
          }
          if (word.includes(keywordLower) || keywordLower.includes(word)) {
            score += 1
          }
        }
      })
    })
    
    // Проверяем совпадения в самом вопросе FAQ
    const faqQuestionLower = faq.question.toLowerCase()
    const faqQuestionWords = faqQuestionLower.split(/\s+/)
    
    // Точное совпадение вопроса (очень высокий приоритет)
    if (normalizedQuestion.includes(faqQuestionLower) || faqQuestionLower.includes(normalizedQuestion)) {
      score += 10 // Увеличor вес
    }
    
    // Совпадение отдельных слов вопроса FAQ
    faqQuestionWords.forEach((fqWord) => {
      if (fqWord.length > 2 && normalizedQuestion.includes(fqWord)) {
        score += 3 // Увеличor вес
      }
    })
    
    return { faq, score }
  })

  // Сортируем по количеству совпадений
  scores.sort((a, b) => b.score - a.score)

  // Если есть значимые совпадения (score >= 2), возвращаем ответ
  if (scores[0].score >= 2) {
    const answer = scores[0].faq.answer
    // Если это уже React.ReactNode, возвращаем как есть
    if (typeof answer !== 'string') {
      return answer
    }
    
    // Если это строка, добавляем ссылки где нужно
    // Заменяем упоминания разделов на ссылки
    let result: React.ReactNode[] = []
    const parts = answer.split(/(раздел[е]? "([^"]+)")/gi)
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const match = part.match(/раздел[е]? "([^"]+)"/i)
      
      if (match) {
        const sectionName = match[1]
        let href = ''
        
        if (sectionName.includes('Tools') || sectionName.includes('инструменты')) {
          href = '/tools'
        } else if (sectionName.includes('Competitions') || sectionName.includes('competitions')) {
          href = '/competitions'
        } else if (sectionName.includes('Authorизация') || sectionName.includes('авторизация') || sectionName.includes('Регистрация') || sectionName.includes('регистрация')) {
          href = '/auth'
        } else if (sectionName.includes('Партнер') || sectionName.includes('партнер')) {
          href = '/competitions/partner'
        }
        
        if (href) {
          result.push(createLink(href, sectionName))
        } else {
          result.push(part)
        }
      } else if (part.includes('contact form')) {
        const before = part.substring(0, part.indexOf('contact form'))
        const after = part.substring(part.indexOf('contact form') + 'contact form'.length)
        result.push(before)
        result.push(createLink('/competitions/partner', 'contact form'))
        result.push(after)
      } else if (part.includes('sign up')) {
        const before = part.substring(0, part.indexOf('sign up'))
        const after = part.substring(part.indexOf('sign up') + 'sign up'.length)
        result.push(before)
        result.push(createLink('/auth?mode=register', 'sign up'))
        result.push(after)
      } else if (part) {
        result.push(part)
      }
    }
    
    return result.length > 0 ? <>{result}</> : answer
  }

  return null
}

// Функция поиска информации о courses
const findCourseInfo = (question: string, context?: Message[]): string | React.ReactNode | null => {
  const normalizedQuestion = question.toLowerCase().trim()
  const questionWords = normalizedQuestion.split(/\s+/).filter(w => w.length > 2)
  
  // Расширенные ключевые слова для courseов
  const courseKeywords = [
    'course', 'courseы', 'обучение', 'учеба', 'lesson', 'lessonи', 'лекция', 'лекции',
    'алготрейдинг', 'квантум', 'acme-exchange', 'python', 'стратегия', 'стратегии',
    'длительность', 'продолжительность', 'неделя', 'недель', 'hourов', 'hourы',
    'студент', 'студенты', 'рейтинг', 'категория', 'уровень', 'beginner', 'advanced',
    'какие courseы', 'есть courseы', 'доступны courseы', 'какие есть courseы', 'список courseов'
  ]
  
  // Ключевые слова для уточняющих вопросов о courseе
  const courseDetailKeywords = [
    'платный', 'платно', 'бесплатный', 'бесплатно', 'цена', 'стоимость', 'стоит',
    'сколько стоит', 'какая цена', 'оплата', 'платеж', 'купить', 'приобрести',
    'длится', 'продолжительность', 'сколько длится', 'сколько недель', 'сколько hourов',
    'lessonов', 'сколько lessonов', 'лекций', 'сколько лекций', 'занятий', 'сколько занятий',
    'уровень', 'сложность', 'для кого', 'подходит', 'требования', 'нужно знать',
    'автор', 'кто ведет', 'преподаватель', 'инструктор'
  ]
  
  // Проверяем контекст для уточняющих вопросов
  let contextCourse = null
  if (context && context.length > 0) {
    // Ищем упоминание courseа в последних сообщениях
    const recentMessages = context.slice(-3).reverse() // Последние 3 сообщения
    for (const msg of recentMessages) {
      if (!msg.isUser && typeof msg.text === 'string') {
        const courses = getAllCourses()
        for (const course of courses) {
          if (msg.text.toLowerCase().includes(course.title.toLowerCase())) {
            contextCourse = course
            break
          }
        }
        if (contextCourse) break
      }
    }
  }
  
  // Проверяем, является ли это уточняющим вопросом о courseе
  let isDetailQuestion = false
  courseDetailKeywords.forEach(keyword => {
    if (normalizedQuestion.includes(keyword)) {
      isDetailQuestion = true
    }
  })
  
  // Если это уточняющий вопрос и есть контекст courseа
  if (isDetailQuestion && contextCourse) {
    let answer: string | React.ReactNode = ''
    
    if (normalizedQuestion.includes('платн') || normalizedQuestion.includes('цена') || 
        normalizedQuestion.includes('стоимость') || normalizedQuestion.includes('стоит') ||
        normalizedQuestion.includes('купить') || normalizedQuestion.includes('приобрести')) {
      if (contextCourse.isFree) {
        answer = `Курс "${contextCourse.title}" is free. `
      } else if (contextCourse.price) {
        answer = `Course price "${contextCourse.title}": ${contextCourse.price} USD. `
      } else {
        answer = (
          <>
            Информацию о стоимости courseа &quot;{contextCourse.title}&quot; вы можете уточнить в разделе {createLink('/tools', '&quot;Tools&quot;')} на платформе.
          </>
        )
      }
    } else if (normalizedQuestion.includes('длит') || normalizedQuestion.includes('продолжительность') ||
               normalizedQuestion.includes('недель') || normalizedQuestion.includes('hourов')) {
      if (contextCourse.duration) {
        answer = `Курс "${contextCourse.title}" длится ${contextCourse.duration}. `
      } else {
        answer = (
          <>
            Информацию о длительности courseа &quot;{contextCourse.title}&quot; вы можете найти в разделе {createLink('/tools', '&quot;Tools&quot;')}.
          </>
        )
      }
    } else if (normalizedQuestion.includes('lesson') || normalizedQuestion.includes('лекц') || 
               normalizedQuestion.includes('занят')) {
      if (contextCourse.lessonsCount) {
        answer = `В courseе "${contextCourse.title}" ${contextCourse.lessonsCount} ${contextCourse.lessonsCount === 1 ? 'lesson' : contextCourse.lessonsCount < 5 ? 'lessonа' : 'lessonов'}. `
      } else {
        answer = (
          <>
            Информацию о количестве lessonов в courseе &quot;{contextCourse.title}&quot; вы можете найти в разделе {createLink('/tools', '&quot;Tools&quot;')}.
          </>
        )
      }
    } else if (normalizedQuestion.includes('уровень') || normalizedQuestion.includes('сложность') ||
               normalizedQuestion.includes('для кого') || normalizedQuestion.includes('подходит')) {
      const levelNames = { beginner: 'beginner', intermediate: 'intermediate', advanced: 'advanced' }
      const levelName = levelNames[contextCourse.level] || contextCourse.level
      answer = `Курс "${contextCourse.title}" is suitable for ${levelName} level. `
      if (contextCourse.description) {
        answer += contextCourse.shortDescription
      }
    } else if (normalizedQuestion.includes('автор') || normalizedQuestion.includes('кто ведет') ||
               normalizedQuestion.includes('преподаватель') || normalizedQuestion.includes('инструктор')) {
      answer = `Курс "${contextCourse.title}" is taught by ${contextCourse.author}. `
    } else {
      // Общая информация о courseе из контекста
      answer = `Курс "${contextCourse.title}": ${contextCourse.shortDescription} `
      if (contextCourse.duration) {
        answer += `Duration: ${contextCourse.duration}. `
      }
      if (contextCourse.level) {
        const levelNames = { beginner: 'beginner', intermediate: 'intermediate', advanced: 'advanced' }
        answer += `Level: ${levelNames[contextCourse.level] || contextCourse.level}. `
      }
    }
    
    return (typeof answer === 'string' ? answer.trim() : answer) || null
  }
  
  let hasCourseKeyword = false
  courseKeywords.forEach(keyword => {
    if (normalizedQuestion.includes(keyword)) {
      hasCourseKeyword = true
    }
  })
  
  // Проверяем фразы типа "какие есть", "какие courseы", "есть courseы"
  const questionPhrases = [
    'какие есть', 'какие courseы', 'есть courseы', 'доступны courseы', 
    'список courseов', 'все courseы', 'какие courseы есть'
  ]
  questionPhrases.forEach(phrase => {
    if (normalizedQuestion.includes(phrase)) {
      hasCourseKeyword = true
    }
  })
  
  if (!hasCourseKeyword && questionWords.length < 2) {
    return null
  }
  
  const allCourses = getAllCourses()
  
  // Filterуем только активные courseы (active or upcoming)
  const activeCourses = allCourses.filter(course => 
    course.status === 'active' || course.status === 'upcoming'
  )
  
  if (activeCourses.length === 0) {
    if (hasCourseKeyword) {
      return 'There are no active courses at the moment. Stay tuned for updates!'
    }
    return null
  }
  
  // Проверяем, запрашивается ли список courseов
  const isListRequest = normalizedQuestion.match(/(какие|есть|доступны|список|все|активные|актуальные).*(course|обучение)/i) ||
    normalizedQuestion.includes('какие courseы') || normalizedQuestion.includes('список courseов')
  
  if (isListRequest || (hasCourseKeyword && normalizedQuestion.includes('активн'))) {
    let answerText = `На платформе сейhour доступно ${activeCourses.length} ${activeCourses.length === 1 ? 'active course' : activeCourses.length < 5 ? 'active courses' : 'active courses'}:\n\n`
    
    activeCourses.forEach((course, index) => {
      answerText += `${index + 1}. "${course.title}"\n`
      answerText += `   ${course.shortDescription}\n`
      if (course.duration) {
        answerText += `   Duration: ${course.duration}\n`
      }
      if (course.level) {
        const levelNames = { beginner: 'beginner', intermediate: 'intermediate', advanced: 'advanced' }
        answerText += `   Level: ${levelNames[course.level] || course.level}\n`
      }
      if (course.studentsCount) {
        answerText += `   Students: ${course.studentsCount}\n`
      }
      answerText += '\n'
    })
    
    const answer = (
      <>
        {answerText.split('\n').map((line, i) => (
          <span key={i}>
            {line}
            {i < answerText.split('\n').length - 1 && <br />}
          </span>
        ))}
        <br />
        Learn more о courses вы можете узнать в разделе {createLink('/tools', '"Tools"')} на платформе.
      </>
    )
    return answer
  }
  
  // Ищем конкретный course по названию or тегам
  let matchedCourse: Course | null = null
  let maxScore = 0
  
  activeCourses.forEach(course => {
    let score = 0
    const courseText = `${course.title} ${course.description} ${course.shortDescription} ${course.tags.join(' ')}`.toLowerCase()
    
    // Проверяем совпадения в названии
    if (normalizedQuestion.includes(course.title.toLowerCase())) {
      score += 10
    }
    
    // Проверяем совпадения в тегах
    course.tags.forEach(tag => {
      if (normalizedQuestion.includes(tag.toLowerCase())) {
        score += 5
      }
    })
    
    // Проверяем совпадения в описании
    questionWords.forEach(word => {
      if (courseText.includes(word)) {
        score += 2
      }
    })
    
    if (score > maxScore) {
      maxScore = score
      matchedCourse = course
    }
  })
  
  if (matchedCourse && maxScore >= 3) {
    const course: Course = matchedCourse
    let text = `На платформе доступен course "${course.title}". `
    text += `${course.shortDescription} `
    
    if (course.duration) {
      text += `Duration: ${course.duration}. `
    }
    if (course.lessonsCount) {
      text += `Lessons: ${course.lessonsCount}. `
    }
    if (course.level) {
      const levelNames = { beginner: 'beginner', intermediate: 'intermediate', advanced: 'advanced' }
      text += `Level: ${levelNames[course.level] || course.level}. `
    }
    if (course.studentsCount) {
      text += `Students: ${course.studentsCount}. `
    }
    if (course.rating) {
      text += `Rating: ${course.rating}/5. `
    }
    
    const answer = (
      <>
        {text}
        Learn more о courseе вы можете узнать в разделе {createLink('/tools', '"Tools"')} на платформе.
      </>
    )
    
    return answer
  }
  
  // Общая информация о courses
  if (hasCourseKeyword) {
    let text = `The platform offers courses on algorithmic trading and machine learning. `
    text += `Now активно ${activeCourses.length} ${activeCourses.length === 1 ? 'course' : activeCourses.length < 5 ? 'courseа' : 'courseов'}. `
    if (activeCourses.length > 0) {
      text += `Например, course "${activeCourses[0].title}". `
      if (activeCourses[0].duration) {
        text += `Duration: ${activeCourses[0].duration}. `
      }
    }
    const answer = (
      <>
        {text}
        Вы можете найти все доступные courseы в разделе {createLink('/tools', '"Tools"')} на платформе.
      </>
    )
    return answer
  }
  
  return null
}

// Функция поиска информации о датасетах и инструментах
const findDatasetInfo = (question: string): string | React.ReactNode | null => {
  const normalizedQuestion = question.toLowerCase().trim()
  const questionWords = normalizedQuestion.split(/\s+/).filter(w => w.length > 2)
  
  const datasetKeywords = [
    'датасет', 'датасеты', 'данные', 'инструмент', 'инструменты', 'acme-exchange', 'бирж',
    'акции', 's&p', 'bitcoin', 'btc', 'криптовалют', 'yahoo finance', 'amazon',
    'ohlcv', 'свечи', 'сделки', 'стакан', 'фьючерсы', 'скачать', 'загрузить',
    'формат', 'csv', 'json', 'размер', 'файл'
  ]
  
  let hasDatasetKeyword = false
  datasetKeywords.forEach(keyword => {
    if (normalizedQuestion.includes(keyword)) {
      hasDatasetKeyword = true
    }
  })
  
  if (!hasDatasetKeyword && questionWords.length < 2) {
    return null
  }
  
  const datasets = getAllDatasets()
  
  if (datasets.length === 0) {
    return null
  }
  
  // Ищем конкретный датасет
  let matchedDataset: Dataset | null = null
  let maxScore = 0
  
  datasets.forEach(dataset => {
    let score = 0
    const datasetText = `${dataset.title} ${dataset.description} ${dataset.shortDescription} ${dataset.tags.join(' ')}`.toLowerCase()
    
    // Проверяем совпадения в названии
    if (normalizedQuestion.includes(dataset.title.toLowerCase())) {
      score += 10
    }
    
    // Проверяем совпадения в тегах
    dataset.tags.forEach(tag => {
      if (normalizedQuestion.includes(tag.toLowerCase())) {
        score += 5
      }
    })
    
    // Проверяем совпадения в описании
    questionWords.forEach(word => {
      if (datasetText.includes(word)) {
        score += 2
      }
    })
    
    if (score > maxScore) {
      maxScore = score
      matchedDataset = dataset
    }
  })
  
  if (matchedDataset && maxScore >= 3) {
    const dataset: Dataset = matchedDataset
    let text = `На платформе доступен датасет "${dataset.title}". `
    text += `${dataset.shortDescription} `
    
    if (dataset.fileSize) {
      text += `Size: ${dataset.fileSize}. `
    }
    if (dataset.format && dataset.format.length > 0) {
      text += `Formats: ${dataset.format.join(', ')}. `
    }
    if (dataset.rows) {
      text += `Rows: ${formatNumber(dataset.rows)}. `
    }
    if (dataset.downloadCount) {
      text += `Downloads: ${dataset.downloadCount}. `
    }
    
    const answer = (
      <>
        {text}
        Вы можете найти этот и другие датасеты в разделе {createLink('/tools', '"Tools"')} на платформе.
      </>
    )
    
    return answer
  }
  
  // Общая информация о датасетах
  if (hasDatasetKeyword) {
    let text = 'The platform offers various datasets for working with financial data: '
    text += 'Acme Exchange data, S&P 500 historical stock data, cryptocurrency data, Yahoo Finance data, and more. '
    text += `Всего доступно ${datasets.length} датасетов. `
    const answer = (
      <>
        {text}
        Вы можете найти все доступные датасеты в разделе {createLink('/tools', '"Tools"')} на платформе.
      </>
    )
    return answer
  }
  
  return null
}

// Функция поиска информации о блоге
const findBlogInfo = (question: string): string | React.ReactNode | null => {
  const normalizedQuestion = question.toLowerCase().trim()
  const questionWords = normalizedQuestion.split(/\s+/).filter(w => w.length > 2)
  
  const blogKeywords = [
    'блог', 'article', 'articles', 'публикация', 'публикации', 'материал', 'материалы',
    'новость', 'новости', 'пост', 'посты', 'автор', 'авторы'
  ]
  
  let hasBlogKeyword = false
  blogKeywords.forEach(keyword => {
    if (normalizedQuestion.includes(keyword)) {
      hasBlogKeyword = true
    }
  })
  
  if (!hasBlogKeyword && questionWords.length < 2) {
    return null
  }
  
  // Ищем конкретную статью по названию or тегам
  let matchedPost: BlogPost | null = null
  let maxScore = 0
  
  blogPosts.forEach(post => {
    let score = 0
    const postText = `${post.title} ${post.excerpt} ${post.category} ${post.tags.join(' ')}`.toLowerCase()
    
    // Проверяем совпадения в названии
    if (normalizedQuestion.includes(post.title.toLowerCase())) {
      score += 10
    }
    
    // Проверяем совпадения в тегах
    post.tags.forEach(tag => {
      if (normalizedQuestion.includes(tag.toLowerCase())) {
        score += 5
      }
    })
    
    // Проверяем совпадения в категории
    if (normalizedQuestion.includes(post.category.toLowerCase())) {
      score += 3
    }
    
    // Проверяем совпадения в описании
    questionWords.forEach(word => {
      if (postText.includes(word)) {
        score += 2
      }
    })
    
    if (score > maxScore) {
      maxScore = score
      matchedPost = post
    }
  })
  
  if (matchedPost && maxScore >= 3) {
    const post: BlogPost = matchedPost
    const answer = (
      <>
        На платформе есть article &quot;{post.title}&quot;. {post.excerpt} 
        {' '}Вы можете прочитать её в разделе {createLink(`/blog/${post.id}`, 'Blog')}.
      </>
    )
    return answer
  }
  
  // Общая информация о блоге
  if (hasBlogKeyword) {
    const answer = (
      <>
        На платформе есть блог с полезными articleми о машинном обучении, финансах, карьере и других темах. 
        Всего доступно {blogPosts.length} {blogPosts.length === 1 ? 'article' : blogPosts.length < 5 ? 'articles' : 'articles'}. 
        {' '}Вы можете найти их в разделе {createLink('/blog', 'Blog')}.
      </>
    )
    return answer
  }
  
  return null
}

// Функция поиска информации о профиле и других разделах
const findPlatformInfo = (question: string): string | React.ReactNode | null => {
  const normalizedQuestion = question.toLowerCase().trim()
  
  // Profile
  if (normalizedQuestion.match(/(профиль|личный кабинет|аккаунт|моя страница)/i)) {
    return (
      <>
        Ваш профиль доступен в разделе {createLink('/profile', 'Profile')}. Там вы найдете информацию о ваших достижениях, participation в competitions, courses и другую статистику.
      </>
    )
  }
  
  // Rating
  if (normalizedQuestion.match(/(рейтинг|топ|лидеры|лучшие participants|таблица лидеров)/i)) {
    return (
      <>
        Rating participants доступен в разделе {createLink('/rating', 'Rating')}. Там вы можете посмотреть топ participants платформы по различным метрикам.
      </>
    )
  }
  
  // Community
  if (normalizedQuestion.match(/(сообщество|группы|форум|обсуждения)/i)) {
    return (
      <>
        Программы багбаунти доступны в разделе {createLink('/bugbounty', 'Bug Bounty')}. Там вы можете ознакомиться с активными программами и отправить отчёт об уязвимости.
      </>
    )
  }
  
  // Settings
  if (normalizedQuestion.match(/(настройки|параметры|конфигурация|изменить профиль|редактировать)/i)) {
    return (
      <>
        Settings профиля доступны в разделе {createLink('/settings', 'Settings')}. Там вы можете изменить личные данные, настройки приватности и другие параметры аккаунта.
      </>
    )
  }
  
  // Progress
  if (normalizedQuestion.match(/(прогресс|достижения|результаты|статистика|мои результаты|успехи)/i)) {
    return (
      <>
        Ваш прогресс по courseам и competitionsм доступен в разделе {createLink('/progress', 'Progress')}. Там вы можете отслеживать свои достижения и результаты обучения.
      </>
    )
  }
  
  // Home страница
  if (normalizedQuestion.match(/(главная|начало|домашняя страница|home)/i)) {
    return (
      <>
        Home страница доступна по адресу {createLink('/', 'Home')}. Там вы найдете обзор платформы, текущие competitions и другую полезную информацию.
      </>
    )
  }
  
  return null
}

// Функция поиска информации о competitions
const findCompetitionInfo = (question: string, competitions: any[]): string | React.ReactNode | null => {
  const normalizedQuestion = question.toLowerCase().trim()
  const questionWords = normalizedQuestion.split(/\s+/).filter(w => w.length > 2)
  
  const competitionKeywords = [
    'competition', 'competitions', 'чемпионат', 'конcourse', 'хакатон',
    'participant', 'participants', 'приз', 'призы', 'награда', 'награды',
    'открыт', 'закрыт', 'начало', 'конец', 'дата', 'срок', 'активные', 'актуальные'
  ]
  
  let hasCompetitionKeyword = false
  competitionKeywords.forEach(keyword => {
    if (normalizedQuestion.includes(keyword)) {
      hasCompetitionKeyword = true
    }
  })
  
  if (!hasCompetitionKeyword) {
    return null
  }
  
  // Filterуем активные competitions (open or upcoming, и endDate не прошел)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const activeCompetitions = competitions.filter(comp => {
    if (comp.status === 'closed') return false
    const endDate = new Date(comp.endDate)
    endDate.setHours(23, 59, 59, 999)
    return (comp.status === 'open' || comp.status === 'upcoming' || comp.status === 'reviewing') && endDate >= today
  })
  
  // Проверяем, запрашивается ли список активных competitions
  const isListRequest = normalizedQuestion.match(/(какие|есть|доступны|список|все|активные|актуальные).*(соревнован|чемпионат|конcourse)/i) ||
    normalizedQuestion.includes('какие competitions') || 
    normalizedQuestion.includes('активные competitions') ||
    normalizedQuestion.includes('актуальные competitions')
  
  if (isListRequest && activeCompetitions.length > 0) {
    let answerText = `На платформе сейhour активно ${activeCompetitions.length} ${activeCompetitions.length === 1 ? 'competition' : activeCompetitions.length < 5 ? 'competitions' : 'competitions'}:\n\n`
    
    activeCompetitions.forEach((comp, index) => {
      const statusLabel = comp.status === 'open' ? 'Open' : comp.status === 'reviewing' ? 'Reviewing results' : 'Coming soon'
      answerText += `${index + 1}. "${comp.title}"\n`
      answerText += `   ${comp.shortDescription}\n`
      answerText += `   Status: ${statusLabel}\n`
      if (comp.prize) {
        answerText += `   Prize: ${comp.prize}\n`
      }
      if (comp.participantsCount !== undefined) {
        answerText += `   Participants: ${comp.participantsCount}\n`
      }
      if (comp.level) {
        answerText += `   Level: ${competitionLevelLabels[comp.level as keyof typeof competitionLevelLabels] || comp.level}\n`
      }
      if ('theme' in comp && comp.theme) {
        answerText += `   Theme: ${competitionThemeLabels[comp.theme as keyof typeof competitionThemeLabels] || comp.theme}\n`
      }
      if (comp.endDate) {
        const endDate = new Date(comp.endDate)
        answerText += `   Until: ${endDate.toLocaleDateString('ru-RU')}\n`
      }
      answerText += '\n'
    })
    
    const answerWithLink = (
      <>
        {answerText.split('\n').map((line, i) => (
          <span key={i}>
            {line}
            {i < answerText.split('\n').length - 1 && <br />}
          </span>
        ))}
        <br />
        Для participation необходимо {createLink('/auth?mode=register', 'sign up')} на платформе и подать заявку на интересующее competition.
      </>
    )
    return answerWithLink
  }
  
  if (activeCompetitions.length === 0) {
    return 'There are no active competitions at the moment. Stay tuned for updates!'
  }
  
  // Общая информация о competitions
  let text = `The platform regularly hosts data analysis and machine learning competitions. `
  text += `Now активно ${activeCompetitions.length} ${activeCompetitions.length === 1 ? 'competition' : activeCompetitions.length < 5 ? 'competitions' : 'competitions'}. `
  text += 'Participants can win cash prizes from $500 to $5,000. '
  text += 'Для participation необходимо '
  const answer = (
    <>
      {text}
      {createLink('/auth?mode=register', 'sign up')} на платформе и подать заявку на интересующее competition. Актуальные competitions вы можете найти в разделе {createLink('/competitions', '"Competitions"')} на платформе.
    </>
  )
  
  return answer
}

// Home функция поиска ответа
const findAnswer = (question: string, context?: Message[], competitions?: any[]): string | React.ReactNode | null => {
  const normalizedQuestion = question.toLowerCase().trim()
  
  // Проверяем, не является ли это уточняющим вопросом (короткий вопрос после контекста)
  const isFollowUpQuestion = context && context.length > 0 && 
    (normalizedQuestion.length < 30 || 
     normalizedQuestion.match(/^(он|она|оно|это|course|датасет|competition|он платный|сколько стоит|какая цена)/i))
  
  // Если это уточняющий вопрос, сначала проверяем контекстные ответы
  if (isFollowUpQuestion) {
    // Проверяем courseы с контекстом
    const courseAnswer = findCourseInfo(question, context)
    if (courseAnswer) {
      return courseAnswer
    }
    
    // Можно добавить аналогичную логику для датасетов и competitions
  }
  
  // Приоритет 0: FAQ для общих вопросов (партнерство, регистрация и т.д.)
  // Проверяем FAQ раньше, если вопрос содержит общие ключевые слова
  const generalFAQKeywords = ['партнер', 'партнерство', 'партнером', 'регистрация', 'sign up', 'награды', 'призы', 'поддержка', 'помощь', 'контакты']
  const hasGeneralFAQKeyword = generalFAQKeywords.some(keyword => normalizedQuestion.includes(keyword))
  
  if (hasGeneralFAQKeyword) {
    const faqAnswer = findFAQAnswer(question)
    if (faqAnswer) {
      return faqAnswer
    }
  }
  
  // Приоритет 1: Вопросы о courses (проверяем раньше FAQ, чтобы не перехватывались)
  const courseKeywords = ['course', 'courseы', 'обучение', 'учеба', 'lesson', 'lessonи', 'лекция', 'лекции']
  const hasCourseKeyword = courseKeywords.some(keyword => normalizedQuestion.includes(keyword))
  const hasCoursePhrase = normalizedQuestion.match(/(какие|есть|доступны|список).*(course|обучение)/i)
  
  if (hasCourseKeyword || hasCoursePhrase) {
    const courseAnswer = findCourseInfo(question, context)
    if (courseAnswer) {
      return courseAnswer
    }
  }
  
  // Приоритет 2: Вопросы о датасетах
  const datasetKeywords = ['датасет', 'датасеты', 'инструмент', 'инструменты', 'acme-exchange', 'данные']
  const hasDatasetKeyword = datasetKeywords.some(keyword => normalizedQuestion.includes(keyword))
  
  if (hasDatasetKeyword) {
    const datasetAnswer = findDatasetInfo(question)
    if (datasetAnswer) {
      return datasetAnswer
    }
  }
  
  // Приоритет 3: Вопросы о competitions
  const competitionKeywords = ['competition', 'competitions', 'чемпионат', 'конcourse', 'хакатон']
  const hasCompetitionKeyword = competitionKeywords.some(keyword => normalizedQuestion.includes(keyword))
  
  if (hasCompetitionKeyword) {
    const competitionAnswer = findCompetitionInfo(question, competitions || [])
    if (competitionAnswer) {
      return competitionAnswer
    }
  }
  
  // Приоритет 4: Вопросы о блоге
  const blogKeywords = ['блог', 'article', 'articles', 'публикация', 'публикации', 'материал', 'материалы', 'новость', 'новости', 'пост', 'посты']
  const hasBlogKeyword = blogKeywords.some(keyword => normalizedQuestion.includes(keyword))
  
  if (hasBlogKeyword) {
    const blogAnswer = findBlogInfo(question)
    if (blogAnswer) {
      return blogAnswer
    }
  }
  
  // Приоритет 5: Вопросы о платформе (профиль, рейтинг, сообщество, настройки, прогресс)
  const platformAnswer = findPlatformInfo(question)
  if (platformAnswer) {
    return platformAnswer
  }
  
  // Приоритет 6: FAQ (если не нашли в специфичных разделах)
  if (!hasCourseKeyword && !hasDatasetKeyword && !hasCompetitionKeyword && !hasBlogKeyword) {
    const faqAnswer = findFAQAnswer(question)
    if (faqAnswer) {
      return faqAnswer
    }
  }
  
  // Если ничего не нашли, даем общий ответ с предложением помощи
  return null
}

export function Assistant() {
  const { data: session } = useSession()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [guestInfo, setGuestInfo] = useState<GuestInfo | null>(null)
  const [showGuestForm, setShowGuestForm] = useState(false)
  const [guestFormData, setGuestFormData] = useState({ name: '', phone: '' })
  const [guestFormErrors, setGuestFormErrors] = useState({ name: '', phone: '' })
  const [competitions, setCompetitions] = useState<any[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const isAuthenticated = !!session?.user

  // Загрузка competitions
  useEffect(() => {
    const loadCompetitions = async () => {
      try {
        const response = await fetch('/api/competitions')
        if (response.ok) {
          const data = await response.json()
          setCompetitions(data)
        }
      } catch (error) {
        console.error('Error loading competitions:', error)
      }
    }
    loadCompetitions()
  }, [])

  // Прокрутка к последнему сообщению
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Фокус на input при открытии
  useEffect(() => {
    if (isOpen && !showGuestForm) {
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }
  }, [isOpen, showGuestForm])

  // При открытии проверяем, нужно ли показывать форму
  useEffect(() => {
    if (isOpen && !isAuthenticated && !guestInfo && !showGuestForm) {
      setShowGuestForm(true)
    }
  }, [isOpen, isAuthenticated, guestInfo, showGuestForm])

  const validateGuestForm = (): boolean => {
    const errors = { name: '', phone: '' }
    let isValid = true

    if (!guestFormData.name.trim()) {
      errors.name = 'Enter your first name'
      isValid = false
    }

    if (!guestFormData.phone.trim()) {
      errors.phone = 'Enter your phone number'
      isValid = false
    } else {
      // Простая валидация телефона (только цифры, минимум 10 символов)
      const phoneRegex = /^[\d\s\-\+\(\)]+$/
      const cleanPhone = guestFormData.phone.replace(/\D/g, '')
      if (!phoneRegex.test(guestFormData.phone) || cleanPhone.length < 10) {
        errors.phone = 'Enter a valid phone number'
        isValid = false
      }
    }

    setGuestFormErrors(errors)
    return isValid
  }

  const handleGuestFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateGuestForm()) {
      setGuestInfo({
        name: guestFormData.name.trim(),
        phone: guestFormData.phone.trim(),
      })
      setShowGuestForm(false)
      // Добавляем приветственное сообщение
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        text: `Hi, ${guestFormData.name.trim()}! I'm Kai Assistant. I can answer questions about:\n\n• Joining competitions\n• Rewards and prizes\n• Courses and learning\n• Datasets and tools\n• Blog and articles\n• Profile and settings\n• Participant ratings\n• Community and groups\n• Partnerships\n• Platform registration\n• Platform audience\n\nAsk your question and I'll try to help!`,
        isUser: false,
        timestamp: new Date(),
      }
      setMessages([welcomeMessage])
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim() || isLoading) return

    // Проверяем, что пользователь авторизован or заполнил форму
    if (!isAuthenticated && !guestInfo) {
      setShowGuestForm(true)
      return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      isUser: true,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const userQuestion = inputValue.trim()
    setInputValue('')
    setIsLoading(true)

    // Имитация задержки для более естественного общения
    setTimeout(() => {
      // Ищем ответ во всех источниках с учетом контекста
      const answer = findAnswer(userQuestion, messages, competitions)
      
      let responseText: string | React.ReactNode
      
      if (answer) {
        // Нашли ответ - может быть строкой or React.ReactNode
        responseText = answer
      } else {
        // Не нашли ответ, предлагаем помощь
        responseText = 'Thank you for your question! I can help you with information about the Collab platform. Try asking about:\n\n• Joining competitions\n• Rewards and prizes\n• Courses and learning\n• Datasets and tools\n• Blog and articles\n• Profile and settings\n• Participant ratings\n• Community and groups\n• Partnerships\n• Platform registration\n\nOr ask another question and I will try to help!'
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        isUser: false,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)
    }, 800)
  }

  const handleToggle = () => {
    const wasClosed = !isOpen
    setIsOpen(!isOpen)
    
    if (wasClosed) {
      // Если открываем чат впервые и пользователь авторизован
      if (isAuthenticated && messages.length === 0) {
        const welcomeMessage: Message = {
          id: Date.now().toString(),
          text: `Hi${session?.user?.name ? `, ${session.user.name}` : ''}! I'm Kai Assistant. I can answer questions about:\n\n• Joining competitions\n• Rewards and prizes\n• Courses and learning\n• Datasets and tools\n• Blog and articles\n• Profile and settings\n• Participant ratings\n• Community and groups\n• Partnerships\n• Platform registration\n• Platform audience\n\nAsk your question and I'll try to help!`,
          isUser: false,
          timestamp: new Date(),
        }
        setMessages([welcomeMessage])
      }
      
      // Если не авторизован и нет данных гостя
      if (!isAuthenticated && !guestInfo) {
        setShowGuestForm(true)
      }
    }
  }

  return (
    <>
      {/* Кнопка-иконка */}
      <button
        onClick={handleToggle}
        className="fixed bottom-4 right-4 md:bottom-6 md:right-6 w-14 h-14 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center z-50 hover:scale-110 active:scale-95"
        style={{
          background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
        }}
        aria-label="Open assistant"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageCircle className="w-6 h-6" />
        )}
      </button>

      {/* Окно чата */}
      {isOpen && (
        <div 
          className="fixed bottom-20 right-4 md:bottom-24 md:right-6 w-[calc(100vw-2rem)] md:w-96 h-[calc(100vh-6rem)] md:h-[600px] max-h-[600px] rounded-xl shadow-2xl flex flex-col z-50 overflow-hidden"
          style={{
            backgroundColor: '#0D0512',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {/* Заголовок */}
          <div 
            className="px-4 py-3 flex items-center justify-between"
            style={{
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div>
              <h3 
                className={interTight.className}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontSize: '18px',
                  fontStyle: 'normal',
                  fontWeight: 400,
                  lineHeight: '1.2',
                }}
              >
                Kai Assistant
              </h3>
              <p 
                className="text-xs"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                  fontFamily: 'Inter, sans-serif',
                  marginTop: '2px',
                }}
              >
                {isAuthenticated
                  ? session.user?.name || 'User'
                  : guestInfo
                  ? guestInfo.name
                  : 'Guest'}
              </p>
            </div>
            <button
              onClick={handleToggle}
              className="transition-colors"
              style={{
                color: 'rgba(255, 255, 255, 0.72)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#FFF' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)' }}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Форма для гостей */}
          {showGuestForm && !isAuthenticated && !guestInfo && (
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="mb-4">
                <h4 
                  className={interTight.className}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontSize: '18px',
                    fontStyle: 'normal',
                    fontWeight: 400,
                    marginBottom: '8px',
                  }}
                >
                  Welcome!
                </h4>
                <p 
                  className="text-sm mb-4"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    lineHeight: '20px',
                  }}
                >
                  Please enter your name and phone number to start chatting with the assistant.
                </p>
              </div>
              <form onSubmit={handleGuestFormSubmit} className="space-y-4">
                <div>
                  <label 
                    className="block mb-2"
                    style={{
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                    }}
                  >
                    Your name
                  </label>
                  <input
                    type="text"
                    value={guestFormData.name}
                    onChange={(e) =>
                      setGuestFormData({ ...guestFormData, name: e.target.value })
                    }
                    placeholder="John Smith"
                    required
                    className="w-full px-4 py-2 rounded-lg focus:outline-none transition-all"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: guestFormErrors.name 
                        ? '1px solid rgba(239, 68, 68, 0.5)' 
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = guestFormErrors.name 
                        ? 'rgba(239, 68, 68, 0.5)' 
                        : 'rgba(255, 255, 255, 0.1)'
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    }}
                  />
                  {guestFormErrors.name && (
                    <p 
                      className="mt-1 text-xs"
                      style={{
                        color: 'rgba(239, 68, 68, 0.8)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      {guestFormErrors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label 
                    className="block mb-2"
                    style={{
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                    }}
                  >
                    Phone number
                  </label>
                  <input
                    type="tel"
                    value={guestFormData.phone}
                    onChange={(e) =>
                      setGuestFormData({ ...guestFormData, phone: e.target.value })
                    }
                    placeholder="+7 (999) 123-45-67"
                    required
                    className="w-full px-4 py-2 rounded-lg focus:outline-none transition-all"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: guestFormErrors.phone 
                        ? '1px solid rgba(239, 68, 68, 0.5)' 
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = guestFormErrors.phone 
                        ? 'rgba(239, 68, 68, 0.5)' 
                        : 'rgba(255, 255, 255, 0.1)'
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    }}
                  />
                  {guestFormErrors.phone && (
                    <p 
                      className="mt-1 text-xs"
                      style={{
                        color: 'rgba(239, 68, 68, 0.8)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      {guestFormErrors.phone}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  className="w-full px-4 py-2 rounded-lg font-medium transition-all duration-200"
                  style={{
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    color: '#FFF',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 600,
                    border: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1'
                  }}
                >
                  Start chat
                </button>
              </form>
            </div>
          )}

          {/* Чат */}
          {!showGuestForm && (
            <>
              {/* Сообщения */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="text-center mt-8">
                    <MessageCircle 
                      className="w-12 h-12 mx-auto mb-2" 
                      style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                    />
                    <p 
                      className="text-sm mb-2"
                      style={{
                        color: 'rgba(255, 255, 255, 0.72)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      Привет! I&apos;m Kai Assistant.
                    </p>
                    <p 
                      className="text-xs"
                      style={{
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      Ask about competitions, courses, datasets, or the platform
                    </p>
                  </div>
                )}
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className="max-w-[80%] rounded-lg px-4 py-2"
                      style={{
                        backgroundColor: message.isUser
                          ? 'rgba(255, 255, 255, 0.1)'
                          : 'rgba(255, 255, 255, 0.05)',
                        border: message.isUser
                          ? '1px solid rgba(255, 255, 255, 0.2)'
                          : '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      <div 
                        className="text-sm whitespace-pre-wrap"
                        style={{
                          color: '#FFF',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          lineHeight: '20px',
                        }}
                      >
                        {typeof message.text === 'string' ? (
                          message.text.split('\n').map((line, i, arr) => (
                            <span key={i}>
                              {line}
                              {i < arr.length - 1 && <br />}
                            </span>
                          ))
                        ) : (
                          <>{message.text}</>
                        )}
                      </div>
                      <p
                        className="text-xs mt-1"
                        style={{
                          color: message.isUser 
                            ? 'rgba(255, 255, 255, 0.72)' 
                            : 'rgba(255, 255, 255, 0.6)',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        {message.timestamp.toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div 
                      className="rounded-lg px-4 py-2"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      <Loader2 
                        className="w-4 h-4 animate-spin" 
                        style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                      />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Форма ввода */}
              <form
                onSubmit={handleSendMessage}
                className="p-4"
                style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Enter your question..."
                    className="flex-1 px-4 py-2 rounded-lg focus:outline-none transition-all"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    }}
                    disabled={isLoading}
                  />
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isLoading}
                    className="px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 600,
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.opacity = '0.9'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.opacity = '1'
                      }
                    }}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      )}
    </>
  )
}
