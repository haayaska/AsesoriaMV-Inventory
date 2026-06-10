# inventario-app — CLAUDE.md

Aplicación web de control de inventario para microempresas chilenas.
Offline-first: funciona sin internet, sincroniza en segundo plano cuando hay conexión.

---

## Stack

| Capa | Tecnología | Motivo |
|------|-----------|--------|
| UI | React 18 + Vite | Build rápido, ya conocido en el proyecto |
| Estilos | CSS modules o Tailwind (sin framework UI) | Liviano, sin dependencias pesadas |
| BD local | Dexie.js (IndexedDB) | Offline nativo, API simple, reactivo |
| Estado global | Zustand | Minimal, sin boilerplate de Redux |
| Routing | React Router v6 | Estándar, simple |
| Sync (fase 2) | Supabase | Auth + PostgreSQL + realtime, tier gratis |
| Deploy | Vercel | Ya en uso en el proyecto |

**No instalar:** Redux, MUI, Ant Design, Axios (usar fetch nativo), moment.js (usar date-fns o Intl).

---

## Estructura de carpetas

```
inventario-app/
├── public/
├── src/
│   ├── db/
│   │   └── index.js          # Definición de la BD Dexie (tablas, versiones)
│   ├── hooks/
│   │   ├── useProducts.js     # CRUD productos desde Dexie
│   │   ├── useMovements.js    # Entradas/salidas de stock
│   │   └── useStats.js        # Cálculos agregados (valor total, alertas)
│   ├── pages/
│   │   ├── Dashboard.jsx      # Vista principal con resumen
│   │   ├── Products.jsx       # Listado y gestión de productos
│   │   ├── Movements.jsx      # Historial de movimientos
│   │   └── Reports.jsx        # Reportes y estadísticas
│   ├── components/
│   │   ├── ui/                # Botones, inputs, modales, badges — sin lógica de negocio
│   │   └── inventory/         # Componentes específicos del dominio (ProductCard, StockBadge, etc.)
│   ├── utils/
│   │   └── format.js          # Formateo de moneda CLP, fechas, cantidades
│   ├── App.jsx
│   └── main.jsx
├── CLAUDE.md                  ← este archivo
├── package.json
└── vite.config.js
```

---

## Modelo de datos (Dexie)

```js
// src/db/index.js
const db = new Dexie('inventario-mv');
db.version(1).stores({
  products:  '++id, sku, name, category, unit, cost_price, sale_price, stock, min_stock, created_at',
  movements: '++id, product_id, type, quantity, note, created_at',
  // type: 'in' | 'out' | 'adjustment'
});
```

**Reglas del modelo:**
- `stock` en `products` es el valor calculado actual. Siempre se actualiza al registrar un movimiento.
- Nunca borrar movimientos — solo hacer ajustes con `type: 'adjustment'`.
- `min_stock` es el umbral para la alerta de stock bajo. Default: 0 (sin alerta).
- Precios en pesos chilenos (número entero, sin decimales).

---

## Convenciones de código

### General
- Archivos de componentes: PascalCase (`ProductForm.jsx`)
- Hooks, utils, db: camelCase (`useProducts.js`)
- Nunca lógica de negocio dentro de componentes JSX — va en hooks o utils
- Comentarios en español (el cliente es chileno, el código lo leerá el dueño eventualmente)

### Hooks de datos
Todos los hooks de datos siguen este patrón:
```js
export function useProducts() {
  const products = useLiveQuery(() => db.products.toArray(), []);
  const add = async (data) => { ... };
  const update = async (id, changes) => { ... };
  const remove = async (id) => { ... };
  return { products, add, update, remove };
}
```
- Usar `useLiveQuery` de Dexie para reactividad automática
- Los hooks NO hacen fetch a red en fase 1 — solo Dexie

### Componentes UI (`src/components/ui/`)
- Props simples, sin lógica de negocio
- Ejemplo: `<Button variant="primary" onClick={fn}>Guardar</Button>`
- No importar `db` ni hooks de datos dentro de `ui/`

### Páginas
- Una página = un archivo en `src/pages/`
- La página orquesta hooks y componentes, no escribe lógica directamente
- Manejo de estado local (modales abiertos, filtros) con `useState` en la página misma

---

## Flujo offline-first

```
Usuario interactúa
  → hook escribe en Dexie (IndexedDB, síncrono desde la perspectiva del usuario)
  → useLiveQuery actualiza la UI automáticamente
  → [Fase 2] Worker en background intenta sync con Supabase
  → Si falla el sync: queda en cola, reintenta al reconectar
```

En fase 1 (MVP), no hay sync. Todo vive en el navegador del usuario.

---

## Comandos

```bash
npm run dev      # desarrollo local
npm run build    # build de producción
npm run preview  # previsualizar build
```

---

## Fases del producto

### Fase 1 — MVP offline (construir ahora)
- [x] Setup Vite + React + Dexie + Zustand + React Router
- [x] Modelo de BD (products + movements) — Dexie v1 en `src/db/index.js`
- [ ] Dashboard: resumen de stock, alertas, valor total — *stub creado*
- [ ] Página Productos: listado, agregar, editar, eliminar — *stub creado*
- [ ] Página Movimientos: registrar entrada/salida, historial — *stub creado*
- [ ] Página Reportes: tabla de valor por categoría, top productos con bajo stock — *stub creado*
- [ ] Responsive mobile-first (los dueños usan celular) — *layout base + nav inferior listos*

> **Progreso (2026-06-09):** Setup inicial commiteado y pusheado a `origin/main`
> (commit `4c291cb`). Proyecto en repo `AsesoriaMV-Inventory`. Pendiente: hooks de
> datos (`useProducts`, `useMovements`, `useStats`) y la lógica de cada página.
> Util de formateo CLP/fecha/cantidad ya disponible en `src/utils/format.js`.

### Fase 2 — Sync en la nube (cuando haya usuarios reales)
- [ ] Integrar Supabase (auth + PostgreSQL)
- [ ] Sync bidireccional Dexie ↔ Supabase
- [ ] Multi-dispositivo: el mismo negocio desde celular y PC
- [ ] Exportar a Excel/CSV

### Fase 3 — Monetización
- [ ] Plan gratis: 1 usuario, hasta 200 productos
- [ ] Plan pagado: multi-usuario, sin límite, reportes avanzados

---

## Lo que Claude Code NO debe hacer

- No instalar librerías de UI pesadas (MUI, Chakra, Ant Design)
- No usar `useEffect` para leer datos de Dexie — usar `useLiveQuery`
- No crear archivos de test por ahora (fase 1 es velocidad)
- No agregar TypeScript sin que se pida explícitamente
- No crear abstracciones prematuras — un archivo por feature es suficiente al inicio
- No modificar el modelo de BD sin actualizar la versión de Dexie (`db.version(n+1)`)
