import { useState } from 'react'

// Valores en blanco para un producto nuevo.
const EMPTY = {
  name: '',
  sku: '',
  category: '',
  unit: '',
  cost_price: '',
  sale_price: '',
  stock: '',
  min_stock: '',
}

// Convierte el producto recibido (números) a strings para los inputs.
function toFormState(product) {
  if (!product) return { ...EMPTY }
  return {
    name: product.name ?? '',
    sku: product.sku ?? '',
    category: product.category ?? '',
    unit: product.unit ?? '',
    cost_price: product.cost_price ?? '',
    sale_price: product.sale_price ?? '',
    stock: product.stock ?? '',
    min_stock: product.min_stock ?? '',
  }
}

// Formulario de producto (alta y edición). No persiste: delega en onSubmit.
export default function ProductForm({ initial, onSubmit, onCancel }) {
  const isEditing = Boolean(initial)
  const [form, setForm] = useState(() => toFormState(initial))
  const [error, setError] = useState('')

  const set = (campo) => (e) =>
    setForm((f) => ({ ...f, [campo]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('El nombre es obligatorio.')
      return
    }

    // Precios y cantidades como enteros (pesos chilenos, sin decimales).
    const data = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category.trim(),
      unit: form.unit.trim(),
      cost_price: Math.max(0, Math.round(Number(form.cost_price) || 0)),
      sale_price: Math.max(0, Math.round(Number(form.sale_price) || 0)),
      min_stock: Math.max(0, Math.round(Number(form.min_stock) || 0)),
    }

    // El stock solo se fija al crear (luego cambia vía movimientos).
    if (!isEditing) {
      data.stock = Math.max(0, Math.round(Number(form.stock) || 0))
    }

    onSubmit(data)
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <label>
        Nombre *
        <input value={form.name} onChange={set('name')} autoFocus required />
      </label>

      <div className="form-row">
        <label>
          SKU / Código
          <input value={form.sku} onChange={set('sku')} />
        </label>
        <label>
          Categoría
          <input value={form.category} onChange={set('category')} />
        </label>
      </div>

      <div className="form-row">
        <label>
          Unidad
          <input
            value={form.unit}
            onChange={set('unit')}
            placeholder="unidad, kg, caja…"
          />
        </label>
        <label>
          Stock mínimo (alerta)
          <input
            type="number"
            min="0"
            value={form.min_stock}
            onChange={set('min_stock')}
          />
        </label>
      </div>

      <div className="form-row">
        <label>
          Precio costo
          <input
            type="number"
            min="0"
            value={form.cost_price}
            onChange={set('cost_price')}
          />
        </label>
        <label>
          Precio venta
          <input
            type="number"
            min="0"
            value={form.sale_price}
            onChange={set('sale_price')}
          />
        </label>
      </div>

      {!isEditing && (
        <label>
          Stock inicial
          <input
            type="number"
            min="0"
            value={form.stock}
            onChange={set('stock')}
          />
        </label>
      )}

      {isEditing && (
        <p className="form-hint">
          Para cambiar el stock usa la página de Movimientos (entradas/salidas).
        </p>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary">
          {isEditing ? 'Guardar cambios' : 'Agregar producto'}
        </button>
      </div>
    </form>
  )
}
