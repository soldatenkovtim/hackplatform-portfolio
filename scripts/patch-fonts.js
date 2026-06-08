// Monkey patch для обхода проблемы с DNS при build
// Этот скрипт заменяет next/font/google на fallback

const originalModule = require('next/font/google')

// Перехватываем импорт Inter_Tight
const originalInterTight = originalModule.Inter_Tight

module.exports = {
  ...originalModule,
  Inter_Tight: function(options) {
    try {
      return originalInterTight(options)
    } catch (error) {
      // Fallback на системный шрифт при ошибке
      return {
        className: 'font-inter-tight',
        style: {
          fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        },
        variable: '--font-inter-tight',
      }
    }
  }
}
