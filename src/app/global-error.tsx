'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body style={{ backgroundColor: '#0D0512', minHeight: '100vh', margin: 0 }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          padding: '40px',
          textAlign: 'center',
          color: '#fff',
          fontFamily: 'Inter, sans-serif',
        }}>
          <h1 style={{ fontSize: '64px', fontWeight: 400, margin: 0, marginBottom: '40px' }}>
            Error
          </h1>
          <h2 style={{ fontSize: '24px', fontWeight: 500, margin: 0, marginBottom: '20px' }}>
            Что-то пошло не так
          </h2>
          <p style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.56)', margin: 0, marginBottom: '40px' }}>
            Произошла критическая ошибка.<br />
            Попробуйте обновить страницу
          </p>
          <button
            onClick={() => reset()}
            style={{
              padding: '16px 32px',
              borderRadius: '8px',
              fontSize: '17px',
              fontWeight: 600,
              cursor: 'pointer',
              background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
              color: '#fff',
              border: 'none',
            }}
          >
            Попробовать снова
          </button>
        </div>
      </body>
    </html>
  )
}
