import { useState } from 'react'
import { useProducts } from '../hooks/useProducts'
import Modal from '../components/ui/Modal.jsx'
import ProductForm from '../components/inventory/ProductForm.jsx'
import ProductCard from '../components/inventory/ProductCard.jsx'

// Página de productos: orquesta el hook useProducts y el modal de formulario.
export default function Products() {
  const { products, add, update, remove } = useProducts()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null) // producto en edición, o null para nuevo
  const [search, setSearch] = useState('')

  const abrirNuevo = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const abrirEdicion = (product) => {
    setEditing(product)
    setModalOpen(true)
  }

  const cerrar = () => {
    setModalOpen(false)
    setEditing(null)
  }

  const guardar = async (data) => {
    if (editing) {
      await update(editing.id, data)
    } else {
      await add(data)
    }
    cerrar()
  }

  const eliminar = async (product) => {
    if (
      window.confirm(
        `¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`
      )
    ) {
      await remove(product.id)
    }
  }

  // useLiveQuery devuelve undefined mientras carga.
  const cargando = products === undefined
  const termino = search.trim().toLowerCase()
  const filtrados = (products ?? []).filter((p) =>
    termino
      ? [p.name, p.sku, p.category]
          .filter(Boolean)
          .some((campo) => campo.toLowerCase().includes(termino))
      : true
  )

  return (
    <section>
      <div className="page-header">
        <h1>Productos</h1>
        <button type="button" className="btn btn-primary" onClick={abrirNuevo}>
          + Agregar
        </button>
      </div>

      {!cargando && products.length > 0 && (
        <input
          className="search-input"
          type="search"
          placeholder="Buscar por nombre, SKU o categoría…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      {cargando && <p className="muted">Cargando productos…</p>}

      {!cargando && products.length === 0 && (
        <div className="empty-state">
          <p>Aún no tienes productos.</p>
          <button type="button" className="btn btn-primary" onClick={abrirNuevo}>
            Agregar el primero
          </button>
        </div>
      )}

      {!cargando && products.length > 0 && filtrados.length === 0 && (
        <p className="muted">No hay productos que coincidan con «{search}».</p>
      )}

      <div className="product-list">
        {filtrados.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onEdit={abrirEdicion}
            onDelete={eliminar}
          />
        ))}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Editar producto' : 'Nuevo producto'}
        onClose={cerrar}
      >
        <ProductForm initial={editing} onSubmit={guardar} onCancel={cerrar} />
      </Modal>
    </section>
  )
}
