import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { useAuth } from '../contexts/AuthContext.jsx'

// Calcula el nuevo stock según el tipo de movimiento.
// 'in' suma, 'out' resta, 'adjustment' fija el stock al valor indicado.
function calcularStock(stockActual, type, quantity) {
  if (type === 'in') return stockActual + quantity
  if (type === 'out') return stockActual - quantity
  if (type === 'adjustment') return quantity
  throw new Error(`Tipo de movimiento desconocido: ${type}`)
}

// Entradas/salidas de stock, acotadas al negocio del usuario activo.
export function useMovements() {
  const { user } = useAuth()
  const businessId = user?.id ?? null

  // Historial del negocio activo, más reciente primero. Sin usuario => vacío.
  const movements = useLiveQuery(
    () =>
      businessId
        ? db.movements
            .where('business_id')
            .equals(businessId)
            .reverse()
            .sortBy('created_at')
        : [],
    [businessId]
  )

  // Registra un movimiento y actualiza el stock del producto en una transacción.
  const add = async ({ product_id, type, quantity, note }) => {
    if (!businessId) throw new Error('No hay un usuario activo')

    return db.transaction('rw', db.products, db.movements, async () => {
      const product = await db.products.get(product_id)
      if (!product || product.business_id !== businessId) {
        throw new Error('El producto no pertenece al negocio activo')
      }

      const nuevoStock = calcularStock(product.stock ?? 0, type, quantity)
      await db.products.update(product_id, { stock: nuevoStock })

      return db.movements.add({
        business_id: businessId,
        product_id,
        type,
        quantity,
        note: note ?? '',
        created_at: new Date().toISOString(),
      })
    })
  }

  return { movements, add }
}
