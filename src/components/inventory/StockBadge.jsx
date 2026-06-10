import { formatQty } from '../../utils/format'

// Muestra el stock actual. Resalta en rojo si está en o bajo el umbral de alerta.
export default function StockBadge({ stock, minStock }) {
  const low = minStock > 0 && stock <= minStock
  return (
    <span className={`stock-badge ${low ? 'low' : ''}`}>
      {formatQty(stock)}
      {low && ' ⚠'}
    </span>
  )
}
