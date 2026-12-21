# Clarity — Finanzas Personales

Aplicación web moderna de gestión de finanzas personales construida con **React**, **TypeScript** y **Vite**. Todos tus datos se guardan automáticamente en `localStorage` con opción de exportar a CSV y hacer backup/restauración en JSON.

## Funcionalidades

- **Resumen (Dashboard):** Patrimonio neto total, ingresos/gastos del mes con variación respecto al mes anterior, tasa de ahorro, gráfico interactivo de flujo de caja de los últimos 6 meses y gráfico de torta de gastos por categoría.
- **Movimientos:** Registro rápido de ingresos y gastos (con soporte para movimientos recurrentes y notas), edición, eliminación, búsqueda instantánea, filtros por período/tipo/categoría/cuenta y exportación a **CSV**.
- **Presupuestos:** Límites mensuales por categoría con barras de progreso y alertas visuales cuando te acercás o superás el tope.
- **Metas de ahorro:** Objetivos personalizados con fecha límite, cálculo automático de ahorro mensual sugerido y botón rápido `+ Aportar`.
- **Cuentas y Billeteras:** Seguimiento de saldos por cuenta (banco, billetera virtual, efectivo, tarjeta de crédito, ahorro) más herramientas de backup JSON, carga de datos de ejemplo o inicio desde cero.
- **Personalización:** Selector de moneda (`ARS`, `USD`, `EUR`), selector de mes y **modo oscuro / claro** responsive.

## Ejecutar en local

```bash
npm install
npm run dev
```

Abrí `http://localhost:5173` en tu navegador.
