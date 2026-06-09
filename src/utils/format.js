// Formateo para el contexto chileno: moneda CLP, fechas y cantidades.

const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

// Formatea un entero de pesos chilenos. Ej: 12000 -> "$12.000"
export function formatCLP(value) {
  return clpFormatter.format(value ?? 0)
}

const dateFormatter = new Intl.DateTimeFormat('es-CL', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

// Acepta timestamp (ms), Date o string ISO. Ej -> "09/06/2026"
export function formatDate(value) {
  if (value == null) return ''
  return dateFormatter.format(new Date(value))
}

const numberFormatter = new Intl.NumberFormat('es-CL')

// Cantidades con separador de miles. Ej: 1500 -> "1.500"
export function formatQty(value) {
  return numberFormatter.format(value ?? 0)
}
