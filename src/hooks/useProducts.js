import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { useAuth } from '../contexts/AuthContext.jsx'

// CRUD de productos, siempre acotado al negocio (business_id) del usuario activo.
export function useProducts() {
  const { user } = useAuth()
  const businessId = user?.id ?? null

  // Solo los productos del negocio activo. Sin usuario => lista vacía.
  const products = useLiveQuery(
    () =>
      businessId
        ? db.products.where('business_id').equals(businessId).toArray()
        : [],
    [businessId]
  )

  const add = async (data) => {
    if (!businessId) throw new Error('No hay un usuario activo')
    return db.products.add({
      ...data,
      business_id: businessId,
      stock: data.stock ?? 0,
      min_stock: data.min_stock ?? 0,
      created_at: new Date().toISOString(),
    })
  }

  const update = async (id, changes) => {
    // No permitimos reasignar el negocio de un producto existente.
    const { business_id, ...safeChanges } = changes
    return db.products.update(id, safeChanges)
  }

  const remove = async (id) => db.products.delete(id)

  return { products, add, update, remove }
}
