import type { NextPageContext } from 'next'

interface PagesErrorProps {
  statusCode?: number
}

/**
 * Fallback страницы Next (`/_error`), если не поднимается `app/error.tsx`.
 * Без этого в dev часто цикл: «missing required error components, refreshing...».
 */
function PagesFallbackError({ statusCode }: PagesErrorProps) {
  return (
    <div
      style={{
        minHeight: '100vh',
        margin: 0,
        backgroundColor: '#0D0512',
        color: '#fff',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
        textAlign: 'center',
      }}
    >
      <h1 style={{ fontSize: 40, fontWeight: 600, margin: '0 0 16px' }}>
        {statusCode ? `Error ${statusCode}` : 'Error'}
      </h1>
      <p style={{ maxWidth: 480, margin: 0, opacity: 0.75, lineHeight: 1.5 }}>
        Не удалось отобразить страницу. Обновите вкладку или вернитесь на главную.
      </p>
    </div>
  )
}

PagesFallbackError.getInitialProps = ({ res, err }: NextPageContext) => {
  const statusCode = res ? res.statusCode : err?.statusCode ?? 404
  return { statusCode }
}

export default PagesFallbackError
