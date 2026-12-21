export default function App() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        padding: '24px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 16,
          background: 'linear-gradient(135deg, #10b981, #0ea5e9)',
          display: 'grid',
          placeItems: 'center',
          fontWeight: 800,
          fontSize: 22,
          color: '#fff',
          boxShadow: '0 12px 32px rgba(16, 185, 129, 0.35)',
        }}
      >
        C
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>
        Clarity — Finanzas Personales
      </h1>
      <p style={{ color: '#94a3b8', maxWidth: 420, lineHeight: 1.6 }}>
        Construyendo tu app de finanzas en vivo... En instantes verás aparecer el
        dashboard, movimientos, presupuestos, metas de ahorro y cuentas.
      </p>
    </div>
  )
}
