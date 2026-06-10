import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { useAuth } from '../contexts/AuthContext.jsx'

// Cálculos agregados para el Dashboard/Reportes, acotados al negocio activo.
export function useStats() {
  const { user } = useAuth()
  const businessId = user?.id ?? null

  return useLiveQuery(
    async () => {
      if (!businessId) {
        return {
          totalProducts: 0,
          totalValue: 0,
          lowStock: [],
        }
      }

      const products = await db.products
        .where('business_id')
        .equals(businessId)
        .toArray()

      // Valor total del inventario a precio de costo.
      const totalValue = products.reduce(
        (acc, p) => acc + (p.cost_price ?? 0) * (p.stock ?? 0),
        0
      )

      // Productos bajo el umbral de alerta (min_stock > 0).
      const lowStock = products.filter(
        (p) => p.min_stock > 0 && p.stock <= p.min_stock
      )

      return {
        totalProducts: products.length,
        totalValue,
        lowStock,
      }
    },
    [businessId],
    // Valor inicial mientras la consulta resuelve.
    { totalProducts: 0, totalValue: 0, lowStock: [] }
  )
}
