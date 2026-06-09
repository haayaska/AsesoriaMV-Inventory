import Dexie from 'dexie'

// Base de datos local (IndexedDB) para el inventario.
// Offline-first: todo vive en el navegador en fase 1.
export const db = new Dexie('inventario-mv')

db.version(1).stores({
  products:
    '++id, sku, name, category, unit, cost_price, sale_price, stock, min_stock, created_at',
  movements: '++id, product_id, type, quantity, note, created_at',
  // type: 'in' | 'out' | 'adjustment'
})

export default db
