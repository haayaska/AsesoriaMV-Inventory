import { formatCLP } from '../../utils/format'
import StockBadge from './StockBadge.jsx'

// Tarjeta de un producto en el listado. Solo presentación + callbacks.
export default function ProductCard({ product, onEdit, onDelete }) {
  return (
    <article className="product-card">
      <div className="product-card-main">
        <h3>{product.name}</h3>
        <p className="product-card-meta">
          {product.sku && <span>{product.sku}</span>}
          {product.category && <span>{product.category}</span>}
        </p>
        <p className="product-card-prices">
          Venta {formatCLP(product.sale_price)} · Costo{' '}
          {formatCLP(product.cost_price)}
        </p>
      </div>

      <div className="product-card-side">
        <StockBadge stock={product.stock} minStock={product.min_stock} />
        {product.unit && <small>{product.unit}</small>}
        <div className="product-card-actions">
          <button type="button" onClick={() => onEdit(product)}>
            Editar
          </button>
          <button
            type="button"
            className="danger"
            onClick={() => onDelete(product)}
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  )
}
