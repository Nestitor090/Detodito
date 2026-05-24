

// =========================================
// CATEGORIA.JS - VERSIÓN CORREGIDA
// =========================================

// Configuración inicial
const categoriaSlug = new URLSearchParams(window.location.search).get('cat') || 'gaseosas';

const categoriasTitulos = {
  'gaseosas': 'Gaseosas',
  'aguas': 'Aguas',
  'abarrotes': 'Abarrotes',
  'galletas': 'Galletas',
  'snacks': 'Snacks',
  'dulces': 'Dulces',
  'cereales': 'Cereales',
  'cervezas': 'Cervezas',
  'panetones': 'Panetones'
};

document.getElementById('categoria-titulo').textContent = categoriasTitulos[categoriaSlug] || 'Productos';

// =========================================
// NOTIFICACIONES
// =========================================

function mostrarNotificacion(mensaje, tipo) {
  const notificacion = document.createElement('div');
  notificacion.textContent = mensaje;
  notificacion.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: ${tipo === 'success' ? '#2e7d32' : '#dc3545'};
    color: white;
    padding: 12px 20px;
    border-radius: 10px;
    z-index: 9999;
    font-size: 0.85rem;
    animation: fadeOutNotificacion 2s ease forwards;
  `;
  document.body.appendChild(notificacion);
  setTimeout(() => notificacion.remove(), 2000);
}

const style = document.createElement('style');
style.textContent = `
  @keyframes fadeOutNotificacion {
    0% { opacity: 1; transform: translateY(0); }
    70% { opacity: 1; transform: translateY(0); }
    100% { opacity: 0; transform: translateY(-20px); visibility: hidden; }
  }
`;
document.head.appendChild(style);

// =========================================
// VARIABLES GLOBALES
// =========================================
let productosGlobales = [];
let cantidadesSeleccionadas = {};
let carrito = {};
let todosLosProductos = [];
let todosLosProductosGlobal = [];
let filtrosActivos = {
  precioMin: 0,
  precioMax: 50,
  soloStock: false,
  orden: 'default',
  marcas: new Set(),
  presentacion: new Set(),
  tipo: new Set(),
  peso: new Set(),
  sabor: new Set()
};
let configuracionFiltros = {};

window.todosLosProductosGlobal = window.todosLosProductosGlobal || [];

// Modifica la función cargarTodosLosProductos para combinar productos.json y tus-productos.json
async function cargarTodosLosProductos() {
  try {
    console.log('📦 Cargando catálogos de productos...');
    const [responseProductos, responseTusProductos] = await Promise.all([
      fetch('/data/productos.json').then(res => res.ok ? res.json() : []),
      fetch('/data/tus-productos.json').then(res => res.ok ? res.json() : [])
    ]);

    // Combinar ambos catálogos para tener una lista completa de productos
    const datos = [...responseProductos, ...responseTusProductos];
    
    // Guardar en TODAS las variables necesarias
    todosLosProductos = datos;
    todosLosProductosGlobal = datos;
    window.todosLosProductosGlobal = datos;  // Variable global para el modal
    window.catalogoCompleto = datos;          // Backup
    
    console.log(`📦 Catálogo completo unificado cargado: ${datos.length} productos (${responseProductos.length} generales, ${responseTusProductos.length} destacados)`);
    return datos;
  } catch (error) {
    console.error('❌ Error cargando catálogo unificado:', error);
    todosLosProductos = [];
    todosLosProductosGlobal = [];
    window.todosLosProductosGlobal = [];
    return [];
  }
}

// =========================================
// FUNCIONES DEL CARRITO
// =========================================

// En categorias.js, reemplaza la función cargarCarrito existente
function cargarCarrito() {
  const carritoGuardado = localStorage.getItem('carrito');
  if (carritoGuardado) {
    try {
      carrito = JSON.parse(carritoGuardado);
    } catch(e) {
      console.error('Error al cargar carrito:', e);
      carrito = {};
      localStorage.removeItem('carrito'); // Limpiar datos corruptos
    }
  } else {
    carrito = {};
  }
  
  // Actualizar inmediatamente la UI completa
  actualizarBadgeCarrito();
  actualizarCarritoModal(); // Esto ya lo tienes, pero es importante llamarlo
}

function guardarCarrito() {
  localStorage.setItem('carrito', JSON.stringify(carrito));
  
  let contadorTotal = 0;
  for (let key in carrito) {
    contadorTotal += carrito[key];
  }
  
  const badgeMobile = document.getElementById('cart-badge-mobile');
  const badgeNav = document.getElementById('cart-badge-nav');
  const badgeCarrito = document.getElementById('carrito-count');
  
  if (badgeMobile) badgeMobile.innerText = contadorTotal;
  if (badgeNav) badgeNav.innerText = contadorTotal;
  if (badgeCarrito) badgeCarrito.innerText = contadorTotal;
  
  console.log('Carrito guardado. Total:', contadorTotal);
  actualizarCarritoModal();
}

function actualizarBadgeCarrito() {
  let contadorTotal = 0;
  for (let key in carrito) {
    contadorTotal += carrito[key];
  }
  
  const badgeMobile = document.getElementById('cart-badge-mobile');
  const badgeNav = document.getElementById('cart-badge-nav');
  const badgeCarrito = document.getElementById('carrito-count');
  
  if (badgeMobile) badgeMobile.innerText = contadorTotal;
  if (badgeNav) badgeNav.innerText = contadorTotal;
  if (badgeCarrito) badgeCarrito.innerText = contadorTotal;
}

function actualizarCantidadDisplay(id) {
  const cantidad = cantidadesSeleccionadas[id] || 0;
  const displays = document.querySelectorAll(`.cantidad-numero-categoria[data-id="${id}"]`);
  displays.forEach(display => {
    if (display) display.textContent = cantidad;
  });
}

// =========================================
// CARGAR CONFIGURACIÓN DE FILTROS
// =========================================
async function cargarConfiguracionFiltros() {
  try {
    const response = await fetch('/data/categorias-config.json');
    const config = await response.json();
    configuracionFiltros = config[categoriaSlug] || { filtros: ['precio', 'stock'], opciones: {} };
    
    // Inicializar filtros activos
    if (configuracionFiltros.filtros) {
      configuracionFiltros.filtros.forEach(filtro => {
        if (!['precio', 'stock'].includes(filtro) && !filtrosActivos[filtro]) {
          filtrosActivos[filtro] = new Set();
        }
      });
    }
    
    filtrosActivos.precioMin = 0;
    filtrosActivos.precioMax = 50;
    filtrosActivos.soloStock = false;
    filtrosActivos.orden = 'default';
    
    generarSidebarFiltros();
  } catch (error) {
    console.error('Error cargando configuración de filtros:', error);
    configuracionFiltros = { filtros: ['precio', 'stock'], opciones: {} };
    generarSidebarFiltros();
  }
}

function generarSidebarFiltros() {
  const sidebar = document.getElementById('filtros-sidebar');
  if (!sidebar) return;
  
  const headerHTML = `
    <div class="filtros-header">
      <h3><i class="fa-solid fa-filter"></i> Filtros</h3>
      <button class="btn-cerrar-filtros d-lg-none" id="cerrar-filtros">
        <i class="fa-solid fa-times"></i>
      </button>
    </div>
  `;
  
  let filtrosHTML = '';
  
  if (configuracionFiltros.filtros) {
    configuracionFiltros.filtros.forEach(filtro => {
      if (filtro === 'precio') {
        filtrosHTML += `
          <div class="filtros-grupo">
            <h4>Precio</h4>
            <div class="rango-precio">
              <input type="range" id="precio-min" min="0" max="50" value="${filtrosActivos.precioMin}">
              <input type="range" id="precio-max" min="0" max="50" value="${filtrosActivos.precioMax}">
              <div class="precio-valores">
                <span>S/ <span id="min-valor">${filtrosActivos.precioMin}</span></span>
                <span>S/ <span id="max-valor">${filtrosActivos.precioMax}</span></span>
              </div>
            </div>
          </div>
        `;
      } else if (filtro === 'stock') {
        filtrosHTML += `
          <div class="filtros-grupo">
            <h4>Disponibilidad</h4>
            <label><input type="checkbox" id="solo-stock" ${filtrosActivos.soloStock ? 'checked' : ''}> Solo productos disponibles</label>
          </div>
        `;
      } else {
        const opciones = configuracionFiltros.opciones?.[filtro] || [];
        const nombreMostrar = {
          'marca': 'Marcas',
          'presentacion': 'Presentación',
          'sabor': 'Sabor',
          'tipo': 'Tipo',
          'peso': 'Peso'
        }[filtro] || filtro;
        
        if (opciones.length > 0) {
          filtrosHTML += `
            <div class="filtros-grupo">
              <h4>${nombreMostrar}</h4>
              <div class="filtros-opciones" id="filtro-${filtro}">
                ${opciones.map(op => `<label><input type="checkbox" value="${op}" data-filtro="${filtro}" ${filtrosActivos[filtro]?.has(op) ? 'checked' : ''}> ${op}</label>`).join('')}
              </div>
            </div>
          `;
        }
      }
    });
  }
  
  const limpiarBtn = `
    <button class="btn-limpiar-filtros" id="limpiar-filtros">
      <i class="fa-solid fa-eraser"></i> Limpiar filtros
    </button>
  `;
  
  sidebar.innerHTML = headerHTML + filtrosHTML + limpiarBtn;
  inicializarEventosFiltros();
}

function inicializarEventosFiltros() {
  document.getElementById('abrir-filtros')?.addEventListener('click', () => {
    document.getElementById('filtros-sidebar').classList.add('abierto');
  });
  
  document.getElementById('cerrar-filtros')?.addEventListener('click', () => {
    document.getElementById('filtros-sidebar').classList.remove('abierto');
  });
  
  document.querySelectorAll('.filtros-opciones input').forEach(input => {
    input.addEventListener('change', (e) => {
      const valor = e.target.value;
      const filtro = e.target.getAttribute('data-filtro');
      if (e.target.checked) {
        filtrosActivos[filtro].add(valor);
      } else {
        filtrosActivos[filtro].delete(valor);
      }
      aplicarFiltros();
    });
  });
  
  const precioMin = document.getElementById('precio-min');
  const precioMax = document.getElementById('precio-max');
  
  precioMin?.addEventListener('input', (e) => {
    filtrosActivos.precioMin = parseInt(e.target.value);
    document.getElementById('min-valor').textContent = filtrosActivos.precioMin;
    aplicarFiltros();
  });
  
  precioMax?.addEventListener('input', (e) => {
    filtrosActivos.precioMax = parseInt(e.target.value);
    document.getElementById('max-valor').textContent = filtrosActivos.precioMax;
    aplicarFiltros();
  });
  
  document.getElementById('solo-stock')?.addEventListener('change', (e) => {
    filtrosActivos.soloStock = e.target.checked;
    aplicarFiltros();
  });
  
  document.getElementById('ordenar')?.addEventListener('change', (e) => {
    filtrosActivos.orden = e.target.value;
    aplicarFiltros();
  });
  
  document.getElementById('limpiar-filtros')?.addEventListener('click', () => {
    Object.keys(filtrosActivos).forEach(key => {
      if (filtrosActivos[key] instanceof Set) {
        filtrosActivos[key].clear();
      }
    });
    filtrosActivos.precioMin = 0;
    filtrosActivos.precioMax = 50;
    filtrosActivos.soloStock = false;
    filtrosActivos.orden = 'default';
    
    document.querySelectorAll('.filtros-opciones input').forEach(cb => cb.checked = false);
    document.getElementById('solo-stock').checked = false;
    document.getElementById('ordenar').value = 'default';
    if (precioMin) precioMin.value = 0;
    if (precioMax) precioMax.value = 50;
    document.getElementById('min-valor').textContent = '0';
    document.getElementById('max-valor').textContent = '50';
    
    aplicarFiltros();
  });
}

function actualizarContadorFiltros() {
  let total = 0;
  Object.keys(filtrosActivos).forEach(key => {
    if (filtrosActivos[key] instanceof Set) {
      total += filtrosActivos[key].size;
    }
  });
  if (filtrosActivos.soloStock) total++;
  if (filtrosActivos.precioMin > 0 || filtrosActivos.precioMax < 50) total++;
  
  const countBadge = document.getElementById('filtros-count');
  if (countBadge) {
    countBadge.textContent = total;
    countBadge.style.display = total > 0 ? 'inline-block' : 'none';
  }
}

// =========================================
// CARGAR PRODUCTOS
// =========================================
async function cargarProductos() {
  try {
    console.log('Cargando productos desde /data/productos.json...');
    const response = await fetch('/data/productos.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const productos = await response.json();
    console.log('Total productos en JSON:', productos.length);
    productosGlobales = productos.filter(p => p.categoria === categoriaSlug);
    console.log(`Productos filtrados para ${categoriaSlug}:`, productosGlobales.length);
    aplicarFiltros();
  } catch (error) {
    console.error('Error cargando productos:', error);
    document.getElementById('productos-grid').innerHTML = '<div class="error-msg">Error al cargar productos</div>';
  }
}

// =========================================
// APLICAR FILTROS
// =========================================
function aplicarFiltros() {
  let productosFiltrados = [...productosGlobales];
  
  // Filtrar por marca
  if (filtrosActivos.marcas?.size > 0) {
    productosFiltrados = productosFiltrados.filter(p => filtrosActivos.marcas.has(p.marca));
  }
  
  // Filtrar por presentación
  if (filtrosActivos.presentacion?.size > 0) {
    productosFiltrados = productosFiltrados.filter(p => filtrosActivos.presentacion.has(p.presentacion));
  }
  
  // Filtrar por tipo
  if (filtrosActivos.tipo?.size > 0) {
    productosFiltrados = productosFiltrados.filter(p => filtrosActivos.tipo.has(p.tipo));
  }
  
  // Filtrar por peso
  if (filtrosActivos.peso?.size > 0) {
    productosFiltrados = productosFiltrados.filter(p => filtrosActivos.peso.has(p.peso));
  }
  
  // Filtrar por sabor
  if (filtrosActivos.sabor?.size > 0) {
    productosFiltrados = productosFiltrados.filter(p => filtrosActivos.sabor.has(p.sabor));
  }
  
  // Filtrar por precio
  productosFiltrados = productosFiltrados.filter(p => 
    p.precio >= filtrosActivos.precioMin && p.precio <= filtrosActivos.precioMax
  );
  
  // Filtrar por stock
  if (filtrosActivos.soloStock) {
    productosFiltrados = productosFiltrados.filter(p => p.stock);
  }
  
  // Ordenar
  switch(filtrosActivos.orden) {
    case 'precio-asc':
      productosFiltrados.sort((a,b) => a.precio - b.precio);
      break;
    case 'precio-desc':
      productosFiltrados.sort((a,b) => b.precio - a.precio);
      break;
    case 'nombre':
      productosFiltrados.sort((a,b) => a.nombre.localeCompare(b.nombre));
      break;
  }
  
  renderizarProductos(productosFiltrados);
  actualizarContadorFiltros();
}

function renderizarProductos(productos) {
  const grid = document.getElementById('productos-grid');
  
  document.getElementById('productos-count').textContent = productos.length;
  
  if (productos.length === 0) {
    grid.innerHTML = '<div class="no-productos">No se encontraron productos</div>';
    return;
  }
  
  grid.innerHTML = productos.map(prod => {
    const cantidadSeleccionada = cantidadesSeleccionadas[prod.id] || 0;
    const sinStock = !prod.stock;
    
    return `
      <div class="producto-card ${sinStock ? 'producto-sin-stock' : ''}" data-producto-id="${prod.id}">
        ${sinStock ? '<span class="badge-sin-stock">Sin stock</span>' : ''}
        <div class="producto-imagen">
          <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy"
            onerror="this.src='https://placehold.co/150x150?text=📦'">
        </div>
        <h3 class="producto-nombre">${prod.nombre}</h3>
        <p class="producto-precio">S/ ${prod.precio.toFixed(2)}</p>
        <div class="cantidad-control-categoria">
          <button class="btn-cantidad-categoria btn-restar" data-id="${prod.id}" ${sinStock ? 'disabled' : ''}>-</button>
          <span class="cantidad-numero-categoria" data-id="${prod.id}">${cantidadSeleccionada}</span>
          <button class="btn-cantidad-categoria btn-sumar" data-id="${prod.id}" ${sinStock ? 'disabled' : ''}>+</button>
        </div>
        <button class="btn-agregar-categoria btn-add-cart" data-id="${prod.id}" ${sinStock ? 'disabled' : ''}>
          <i class="fa-solid fa-cart-plus me-1"></i> Agregar
        </button>
      </div>
    `;
  }).join('');
  
  inicializarEventosCantidad();
  inicializarEventosAgregarCarrito();
}

// =========================================
// EVENTOS DE CANTIDAD Y AGREGAR
// =========================================

function inicializarEventosCantidad() {
  document.querySelectorAll('.btn-cantidad-categoria.btn-sumar, .btn-sumar').forEach(btn => {
    btn.removeEventListener('click', handleSumar);
    btn.addEventListener('click', handleSumar);
  });
  document.querySelectorAll('.btn-cantidad-categoria.btn-restar, .btn-restar').forEach(btn => {
    btn.removeEventListener('click', handleRestar);
    btn.addEventListener('click', handleRestar);
  });
}

function handleSumar(e) {
  e.stopPropagation();
  const id = e.target.getAttribute('data-id');
  if (!id) return;
  cantidadesSeleccionadas[id] = (cantidadesSeleccionadas[id] || 0) + 1;
  actualizarCantidadDisplay(id);
}

function handleRestar(e) {
  e.stopPropagation();
  const id = e.target.getAttribute('data-id');
  if (!id) return;
  if (cantidadesSeleccionadas[id] > 0) {
    cantidadesSeleccionadas[id]--;
    actualizarCantidadDisplay(id);
  }
}

function inicializarEventosAgregarCarrito() {
  document.querySelectorAll('.btn-add-cart, .btn-agregar-categoria').forEach(btn => {
    btn.removeEventListener('click', handleAgregarCarrito);
    btn.addEventListener('click', handleAgregarCarrito);
  });
}

function handleAgregarCarrito(e) {
  e.stopPropagation();
  e.preventDefault();
  
  let boton = e.target.closest('.btn-add-cart');
  if (!boton) boton = e.target.closest('.btn-agregar-categoria');
  if (!boton) return;
  
  const id = boton.getAttribute('data-id');
  if (!id) return;
  
  let cantidadAAgregar = cantidadesSeleccionadas[id] || 0;
  if (cantidadAAgregar === 0) cantidadAAgregar = 1;
  
  carrito[id] = (carrito[id] || 0) + cantidadAAgregar;
  cantidadesSeleccionadas[id] = 0;
  actualizarCantidadDisplay(id);
  guardarCarrito();
  
  const textoOriginal = boton.innerHTML;
  boton.innerHTML = "✓ Añadido!";
  boton.style.backgroundColor = "#2e7d32";
  setTimeout(() => {
    boton.innerHTML = textoOriginal;
    boton.style.backgroundColor = "#ff5500";
  }, 1000);
  
  mostrarNotificacion('Producto agregado al carrito', 'success');
}

// =========================================
// CARRITO MODAL
// =========================================

function abrirCarritoModal() {
  actualizarCarritoModal();
  const modalElement = document.getElementById('carritoModal');
  if (modalElement) {
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
  }
}

function actualizarCarritoModal() {
  const carritoVacio = document.getElementById('carrito-vacio');
  const carritoLleno = document.getElementById('carrito-lleno');
  const carritoItems = document.getElementById('carrito-items');
  const carritoCount = document.getElementById('carrito-count');
  const floatingCount = document.getElementById('floating-count');
  const cartFloating = document.getElementById('cart-floating');
  
  // Calcular total de productos
  let totalProductos = 0;
  for (let key in carrito) {
    totalProductos += carrito[key];
  }
  
  // Actualizar contadores visuales
  if (carritoCount) carritoCount.textContent = totalProductos;
  if (floatingCount) floatingCount.textContent = totalProductos;
  if (cartFloating) cartFloating.style.display = totalProductos > 0 ? 'flex' : 'none';
  
  // Si el carrito está vacío, mostrar mensaje y salir
  if (totalProductos === 0) {
    if (carritoVacio) carritoVacio.style.display = 'block';
    if (carritoLleno) carritoLleno.style.display = 'none';
    return;
  }
  
  // Mostrar sección de carrito lleno
  if (carritoVacio) carritoVacio.style.display = 'none';
  if (carritoLleno) carritoLleno.style.display = 'block';
  
  let subtotal = 0;
  let itemsHTML = '';
  
  // ⭐⭐⭐ CORRECCIÓN AQUÍ ⭐⭐⭐
  // USAR EL CATÁLOGO COMPLETO, NO SOLO EL DE LA CATEGORÍA
  const catalogoCompleto = todosLosProductos && todosLosProductos.length > 0 
    ? todosLosProductos 
    : (window.todosLosProductosGlobal || []);
  
  console.log(`🔍 Usando catálogo completo (${catalogoCompleto.length} productos) para mostrar carrito`);
  
  // Recorrer cada producto en el carrito
  for (let id in carrito) {
    const cantidad = carrito[id];
    
    // Buscar el producto en el catálogo COMPLETO
    let producto = catalogoCompleto.find(p => p.id == id);
    
    if (producto) {
      const totalProducto = producto.precio * cantidad;
      subtotal += totalProducto;
      
      itemsHTML += `
        <div class="carrito-item" data-id="${id}">
          <div class="carrito-item-imagen">
            <img src="${producto.imagen || ''}" alt="${producto.nombre}" 
                 onerror="this.src='https://placehold.co/70x70?text=📦'">
          </div>
          <div class="carrito-item-info">
            <div class="carrito-item-nombre">${producto.nombre}</div>
            <div class="carrito-item-precio">S/ ${producto.precio.toFixed(2)} c/u</div>
          </div>
          <div class="carrito-item-cantidad">
            <button class="carrito-restar" data-id="${id}">-</button>
            <span>${cantidad}</span>
            <button class="carrito-sumar" data-id="${id}">+</button>
          </div>
          <div class="carrito-item-subtotal">S/ ${totalProducto.toFixed(2)}</div>
          <button class="btn-eliminar-item" data-id="${id}">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      `;
    } else {
      console.warn(`⚠️ Producto con ID ${id} NO ENCONTRADO en catálogo completo`);
    }
  }
  
  // Insertar el HTML generado
  if (carritoItems) carritoItems.innerHTML = itemsHTML;
  
  // Actualizar totales
  const subtotalEl = document.getElementById('subtotal');
  const totalEl = document.getElementById('total');
  
  if (subtotalEl) subtotalEl.textContent = `S/ ${subtotal.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `S/ ${subtotal.toFixed(2)}`;
  
  // Re-asignar eventos
  document.querySelectorAll('.carrito-sumar').forEach(btn => {
    btn.removeEventListener('click', handleCarritoSumar);
    btn.addEventListener('click', handleCarritoSumar);
  });
  
  document.querySelectorAll('.carrito-restar').forEach(btn => {
    btn.removeEventListener('click', handleCarritoRestar);
    btn.addEventListener('click', handleCarritoRestar);
  });
  
  document.querySelectorAll('.btn-eliminar-item').forEach(btn => {
    btn.removeEventListener('click', handleCarritoEliminar);
    btn.addEventListener('click', handleCarritoEliminar);
  });
  
  console.log(`✅ Carrito modal actualizado: ${totalProductos} productos, Total: S/ ${subtotal.toFixed(2)}`);
}

function handleCarritoSumar(e) {
  const id = e.target.getAttribute('data-id');
  carrito[id] = (carrito[id] || 0) + 1;
  guardarCarrito();
  actualizarCarritoModal();
  actualizarCantidadDisplay(id);
}

function handleCarritoRestar(e) {
  const id = e.target.getAttribute('data-id');
  if (carrito[id] && carrito[id] > 1) {
    carrito[id]--;
  } else {
    delete carrito[id];
  }
  guardarCarrito();
  actualizarCarritoModal();
  actualizarCantidadDisplay(id);
}

function handleCarritoEliminar(e) {
  const id = e.target.getAttribute('data-id');
  delete carrito[id];
  guardarCarrito();
  actualizarCarritoModal();
  actualizarCantidadDisplay(id);
  mostrarNotificacion('Producto eliminado del carrito', 'success');
}

function inicializarCarritoUI() {
  document.querySelectorAll('a[href="#carrito"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      abrirCarritoModal();
    });
  });
  
  const cartFloating = document.getElementById('cart-floating');
  if (cartFloating) cartFloating.addEventListener('click', abrirCarritoModal);
  
  const btnPagar = document.getElementById('btn-pagar');
  if (btnPagar) {
    btnPagar.addEventListener('click', () => {
      if (Object.keys(carrito).length === 0) {
        mostrarNotificacion('No hay productos en el carrito', 'error');
        return;
      }
      mostrarNotificacion('Redirigiendo al pago...', 'success');
    });
  }
}

// =========================================
// BUSCADOR AVANZADO
// =========================================

function cargarTodosLosProductosBusqueda() {
  fetch('/data/productos.json')
    .then(respuesta => respuesta.json())
    .then(datos => {
      todosLosProductosGlobal = datos;
      console.log(`Buscador cargado con ${todosLosProductosGlobal.length} productos`);
    })
    .catch(error => console.error("Error cargando productos:", error));
}

function ocultarResultadosBusquedaCategoria() {
  const searchResults = document.getElementById('search-results');
  if (searchResults) searchResults.style.display = 'none';
}

function mostrarResultadosBusquedaCategoria(resultados, busqueda) {
  const searchResults = document.getElementById('search-results');
  const resultsContainer = searchResults?.querySelector('.search-results-container');
  
  if (!resultsContainer) return;
  
  if (resultados.length === 0) {
    resultsContainer.innerHTML = `<div class="search-no-results">No encontramos "${busqueda}"</div>`;
    searchResults.style.display = 'block';
    return;
  }
  
  resultsContainer.innerHTML = resultados.map(prod => `
    <div class="search-result-item" data-id="${prod.id}">
      <div class="search-result-imagen">
        <img src="${prod.imagen}" alt="${prod.nombre}" onerror="this.src='https://placehold.co/60x60?text=📦'">
      </div>
      <div class="search-result-info">
        <div class="search-result-nombre">${prod.nombre}</div>
        <div class="search-result-precio">S/ ${prod.precio.toFixed(2)}</div>
      </div>
      <button class="search-btn-agregar" data-id="${prod.id}">
        <i class="fa-solid fa-cart-plus"></i> Agregar
      </button>
    </div>
  `).join('');
  
  searchResults.style.display = 'block';
  
  document.querySelectorAll('.search-btn-agregar').forEach(btn => {
    btn.removeEventListener('click', handleBuscarAgregar);
    btn.addEventListener('click', handleBuscarAgregar);
  });
}

function handleBuscarAgregar(e) {
  e.stopPropagation();
  const id = e.target.getAttribute('data-id');
  carrito[id] = (carrito[id] || 0) + 1;
  guardarCarrito();
  const btn = e.target;
  btn.innerHTML = '✓';
  setTimeout(() => btn.innerHTML = '<i class="fa-solid fa-cart-plus"></i> Agregar', 1000);
}

function filtrarProductosBusquedaCategoria(texto) {
  if (!texto || texto.length < 2) {
    ocultarResultadosBusquedaCategoria();
    return [];
  }
  const textoLower = texto.toLowerCase();
  return todosLosProductosGlobal.filter(prod => 
    prod.nombre.toLowerCase().includes(textoLower)
  ).slice(0, 10);
}

function inicializarBuscadorCategoria() {
  const inputBusqueda = document.getElementById('input-busqueda');
  if (!inputBusqueda) return;
  
  let timeoutId;
  inputBusqueda.addEventListener('input', (e) => {
    clearTimeout(timeoutId);
    const texto = e.target.value.trim();
    if (texto.length < 2) {
      ocultarResultadosBusquedaCategoria();
      return;
    }
    timeoutId = setTimeout(() => {
      const resultados = filtrarProductosBusquedaCategoria(texto);
      mostrarResultadosBusquedaCategoria(resultados, texto);
    }, 300);
  });
  
  document.addEventListener('click', (e) => {
    const searchWrapper = document.querySelector('.search-wrapper');
    if (searchWrapper && !searchWrapper.contains(e.target)) {
      ocultarResultadosBusquedaCategoria();
    }
  });
}

// =========================================
// SCROLL AL PRODUCTO SELECCIONADO
// =========================================
const productId = new URLSearchParams(window.location.search).get('producto');
if (productId) {
  setTimeout(() => {
    const productoElement = document.querySelector(`.producto-card[data-producto-id="${productId}"]`);
    if (productoElement) {
      productoElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      productoElement.style.border = '2px solid #ff5500';
      setTimeout(() => productoElement.style.border = '', 3000);
    }
  }, 500);
}

// =========================================
// INICIALIZACIÓN PRINCIPAL
// =========================================
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 Inicializando categoría:', categoriaSlug);
  
  // =============================================
  // PASO 1: Cargar el catálogo COMPLETO primero
  // =============================================
  console.log('📦 Cargando catálogo completo de productos...');
  await cargarTodosLosProductos();
  // Ahora todosLosProductos tiene TODOS los productos del JSON
  
  // =============================================
  // PASO 2: Cargar el carrito del localStorage
  // =============================================
  console.log('🛒 Cargando carrito desde localStorage...');
  cargarCarrito();
  // Ahora carrito tiene los productos guardados de cualquier página
  
  // =============================================
  // PASO 3: Inicializar UI del carrito
  // =============================================
  inicializarCarritoUI();
  console.log('🎨 UI del carrito inicializada');
  
  // =============================================
  // PASO 4: Cargar configuración de filtros
  // =============================================
  console.log('🔧 Cargando configuración de filtros...');
  await cargarConfiguracionFiltros();
  
  // =============================================
  // PASO 5: Cargar productos de la categoría actual
  // =============================================
  console.log(`📋 Cargando productos de la categoría: ${categoriaSlug}`);
  await cargarProductos();
  // Ahora productosGlobales tiene solo los de esta categoría
  
  // =============================================
  // PASO 6: Inicializar buscador
  // =============================================
  // NOTA: cargarTodosLosProductosBusqueda() y cargarTodosLosProductos() 
  // hacen lo mismo, así que podemos saltar la duplicada
  // y solo inicializar el buscador
  inicializarBuscadorCategoria();
  console.log('🔍 Buscador inicializado');
  
  // =============================================
  // PASO 7: Scroll al producto si viene de URL
  // =============================================
  const productId = new URLSearchParams(window.location.search).get('producto');
  if (productId) {
    setTimeout(() => {
      const productoElement = document.querySelector(`.producto-card[data-producto-id="${productId}"]`);
      if (productoElement) {
        productoElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        productoElement.style.border = '2px solid #ff5500';
        productoElement.style.boxShadow = '0 0 15px rgba(255, 85, 0, 0.3)';
        setTimeout(() => {
          productoElement.style.border = '';
          productoElement.style.boxShadow = '';
        }, 3000);
        console.log(`📍 Scroll al producto ${productId}`);
      }
    }, 800);
  }
  
  console.log('✅ Inicialización completada exitosamente');
  console.log('   - Catálogo completo:', todosLosProductos?.length || 0, 'productos');
  console.log('   - Categoría actual:', productosGlobales?.length || 0, 'productos');
  console.log('   - Items en carrito:', Object.keys(carrito).length || 0, 'tipos de productos');
});

// =========================================
// FUNCIÓN UNIFICADA PARA CARGAR CATÁLOGO - YA DELEGADA
// =========================================
// Ya no es necesario re-declararla aquí, se utiliza la versión unificada al inicio

// =========================================
// ELIMINAR ESTA FUNCIÓN SI EXISTE (está duplicada)
// =========================================
// Si tienes una función llamada cargarTodosLosProductosBusqueda(),
// puedes eliminarla o dejarla como un alias:
function cargarTodosLosProductosBusqueda() {
  // Esta función ya no es necesaria porque cargarTodosLosProductos()
  // ya carga el catálogo completo al inicio
  console.log('⚠️ cargarTodosLosProductosBusqueda() es redundante, usando catálogo ya cargado');
  return Promise.resolve(todosLosProductosGlobal);
}

// =========================================
// CHECKOUT - FORMULARIO DE PAGO (PARA CATEGORIA.JS)
// =========================================

// Variable global para mantener el carrito y productos en checkout
let carritoCheckout = {};
let productosCheckout = [];

// Función para cargar productos desde las fuentes disponibles
function cargarProductosCheckout() {
  return new Promise((resolve) => {
    // Usar el catálogo completo unificado si ya existe
    if (todosLosProductos && todosLosProductos.length > 0) {
      productosCheckout = todosLosProductos;
      console.log('Productos checkout cargados desde todosLosProductos:', productosCheckout.length);
      resolve(productosCheckout);
      return;
    }
    
    // Si no se ha cargado (caso raro), cargar de productos.json y tus-productos.json
    console.log('📦 Cargando catálogo para checkout...');
    Promise.all([
      fetch('/data/productos.json').then(res => res.ok ? res.json() : []),
      fetch('/data/tus-productos.json').then(res => res.ok ? res.json() : [])
    ]).then(([res1, res2]) => {
      productosCheckout = [...res1, ...res2];
      console.log('Productos checkout cargados desde JSON:', productosCheckout.length);
      resolve(productosCheckout);
    }).catch(error => {
      console.error('Error cargando productos para checkout:', error);
      productosCheckout = [];
      resolve(productosCheckout);
    });
  });
}

// Función para sincronizar el carrito antes de usar
function sincronizarCarritoCheckout() {
  if (carrito && Object.keys(carrito).length > 0) {
    carritoCheckout = JSON.parse(JSON.stringify(carrito));
  } else {
    const carritoStorage = localStorage.getItem('carrito');
    if (carritoStorage) {
      carritoCheckout = JSON.parse(carritoStorage);
    }
  }
  return carritoCheckout;
}

// Función para obtener un producto por ID
function obtenerProductoPorId(id) {
  // Buscar en productosCheckout (que ahora tiene el catálogo unificado)
  let producto = productosCheckout.find(p => p.id == id);
  if (!producto && todosLosProductos) {
    producto = todosLosProductos.find(p => p.id == id);
  }
  if (!producto && productosGlobales) {
    producto = productosGlobales.find(p => p.id == id);
  }
  return producto;
}

function abrirCheckoutModal() {
  cargarProductosCheckout().then(() => {
    sincronizarCarritoCheckout();
    
    if (Object.keys(carritoCheckout).length === 0) {
      mostrarNotificacion('No hay productos en el carrito', 'error');
      return;
    }
    
    const modalElement = document.getElementById('checkoutModal');
    if (!modalElement) {
      console.error('No se encontró el modal #checkoutModal');
      mostrarNotificacion('Error al abrir el formulario', 'error');
      return;
    }
    
    // Cerrar modal del carrito
    const carritoModalEl = document.getElementById('carritoModal');
    if (carritoModalEl) {
      const carritoModal = bootstrap.Modal.getInstance(carritoModalEl);
      if (carritoModal) carritoModal.hide();
    }
    
    actualizarResumenPedido();
    
    // Limpiar formulario
    const nombreInput = document.getElementById('checkout-nombre');
    const celularInput = document.getElementById('checkout-celular');
    const pagoSelect = document.getElementById('checkout-pago');
    const comentarioTextarea = document.getElementById('checkout-comentario');
    
    if (nombreInput) nombreInput.value = '';
    if (celularInput) celularInput.value = '';
    if (pagoSelect) pagoSelect.value = '';
    if (comentarioTextarea) comentarioTextarea.value = '';
    
    const btnEnviar = document.getElementById('btn-enviar-pedido');
    if (btnEnviar) btnEnviar.disabled = true;
    
    try {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    } catch (error) {
      console.error('Error al abrir el modal:', error);
    }
  });
}

function regresarAlCarrito() {
  const checkoutModalEl = document.getElementById('checkoutModal');
  if (checkoutModalEl) {
    const checkoutModal = bootstrap.Modal.getInstance(checkoutModalEl);
    if (checkoutModal) checkoutModal.hide();
  }
  
  const carritoModalEl = document.getElementById('carritoModal');
  if (carritoModalEl) {
    const carritoModal = new bootstrap.Modal(carritoModalEl);
    carritoModal.show();
  }
}

function actualizarResumenPedido() {
  const resumenContainer = document.getElementById('resumen-items');
  const totalSpan = document.getElementById('resumen-total-valor');
  
  if (!resumenContainer) return;
  
  sincronizarCarritoCheckout();
  
  let subtotal = 0;
  let itemsHTML = '';
  
  if (Object.keys(carritoCheckout).length === 0) {
    resumenContainer.innerHTML = '<div class="resumen-vacio">No hay productos en el carrito</div>';
    if (totalSpan) totalSpan.textContent = 'S/ 0.00';
    return;
  }
  
  for (let id in carritoCheckout) {
    const cantidad = carritoCheckout[id];
    const producto = obtenerProductoPorId(id);
    
    if (producto) {
      const totalProducto = producto.precio * cantidad;
      subtotal += totalProducto;
      
      itemsHTML += `
        <div class="resumen-item">
          <div class="resumen-item-info">
            <div class="resumen-item-nombre">${producto.nombre}</div>
            <div class="resumen-item-detalle">Cant: ${cantidad} | S/ ${producto.precio.toFixed(2)} c/u</div>
          </div>
          <div class="resumen-item-precio">S/ ${totalProducto.toFixed(2)}</div>
        </div>
      `;
    }
  }
  
  resumenContainer.innerHTML = itemsHTML;
  if (totalSpan) totalSpan.textContent = `S/ ${subtotal.toFixed(2)}`;
}

function generarMensajeWhatsApp() {
  sincronizarCarritoCheckout();
  
  const nombre = document.getElementById('checkout-nombre')?.value.trim() || '';
  const celular = document.getElementById('checkout-celular')?.value.trim() || '';
  const metodoPago = document.getElementById('checkout-pago')?.value || '';
  const comentario = document.getElementById('checkout-comentario')?.value.trim() || '';
  
  let subtotal = 0;
  let itemsDetalle = '';
  
  for (let id in carritoCheckout) {
    const cantidad = carritoCheckout[id];
    const producto = obtenerProductoPorId(id);
    
    if (producto) {
      const totalProducto = producto.precio * cantidad;
      subtotal += totalProducto;
      
      itemsDetalle += `• *${producto.nombre}*%0A`;
      itemsDetalle += `  Cant: ${cantidad} | S/ ${producto.precio.toFixed(2)} c/u | Subt: S/ ${totalProducto.toFixed(2)}%0A`;
    }
  }
  
  if (!itemsDetalle) {
    itemsDetalle = `⚠️ *Error: No se encontraron productos*%0A`;
  }
  
  let mensaje = `🛒 *NUEVO PEDIDO - DETODITO* 🛒%0A%0A`;
  mensaje += `👤 *Cliente:* ${nombre || 'No especificado'}%0A`;
  mensaje += `📞 *Celular:* ${celular || 'No especificado'}%0A`;
  mensaje += `📦 *Recojo en tienda*%0A`;
  mensaje += `💳 *Método de pago:* ${metodoPago || 'No especificado'}%0A`;
  mensaje += `%0A`;
  mensaje += `📦 *DETALLE DEL PEDIDO:*%0A`;
  mensaje += `──────────────────────%0A`;
  mensaje += itemsDetalle;
  mensaje += `──────────────────────%0A`;
  mensaje += `💰 *TOTAL A PAGAR:* S/ ${subtotal.toFixed(2)}%0A`;
  mensaje += `%0A`;
  
  if (comentario) {
    mensaje += `📝 *Comentario:* ${comentario}%0A`;
    mensaje += `%0A`;
  }
  
   mensaje += `🙏 *Gracias por tu compra!*%0A`;
  mensaje += `🏪 *Detodito –  Tu tienda de confianza*%0A`;
  mensaje += `📍 *Dirección:* Mercado Ciudad de Dios*%0A`;
  mensaje += `🔗 *Visítanos:* https://detodito-ten.vercel.app/index.html`;
  
  return mensaje;
}

function inicializarCheckout() {
  const nombreInput = document.getElementById('checkout-nombre');
  const celularInput = document.getElementById('checkout-celular');
  const pagoSelect = document.getElementById('checkout-pago');
  const btnEnviar = document.getElementById('btn-enviar-pedido');
  
  function validarFormulario() {
    const nombreValido = nombreInput?.value.trim().length >= 3;
    const celularValido = celularInput?.value.trim().length >= 9;
    const pagoValido = pagoSelect?.value !== '';
    
    if (btnEnviar) {
      btnEnviar.disabled = !(nombreValido && celularValido && pagoValido);
    }
  }
  
  if (nombreInput) nombreInput.addEventListener('input', validarFormulario);
  if (celularInput) celularInput.addEventListener('input', validarFormulario);
  if (pagoSelect) pagoSelect.addEventListener('change', validarFormulario);
  
  const btnRegresar = document.getElementById('btn-regresar-carrito');
  if (btnRegresar) {
    btnRegresar.addEventListener('click', regresarAlCarrito);
  }
  
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const nombre = document.getElementById('checkout-nombre')?.value.trim();
      const celular = document.getElementById('checkout-celular')?.value.trim();
      const metodoPago = document.getElementById('checkout-pago')?.value;
      
      if (!nombre || nombre.length < 3) {
        mostrarNotificacion('Ingrese un nombre válido', 'error');
        return;
      }
      if (!celular || celular.length < 9) {
        mostrarNotificacion('Ingrese un celular válido (9 dígitos)', 'error');
        return;
      }
      if (!metodoPago) {
        mostrarNotificacion('Seleccione un método de pago', 'error');
        return;
      }
      
      sincronizarCarritoCheckout();
      
      if (Object.keys(carritoCheckout).length === 0) {
        mostrarNotificacion('No hay productos en el carrito', 'error');
        return;
      }
      
      const mensaje = generarMensajeWhatsApp();
      const numeroWhatsApp = '51995777809';
      const url = `https://wa.me/${numeroWhatsApp}?text=${mensaje}`;
      
      window.open(url, '_blank');
      
      const checkoutModalEl = document.getElementById('checkoutModal');
      if (checkoutModalEl) {
        const checkoutModal = bootstrap.Modal.getInstance(checkoutModalEl);
        if (checkoutModal) checkoutModal.hide();
      }
      
      mostrarNotificacion('Pedido enviado correctamente. Serás redirigido a WhatsApp.', 'success');
    });
  }
}

function modificarBotonPagar() {
  const btnPagar = document.getElementById('btn-pagar');
  if (btnPagar) {
    btnPagar.removeEventListener('click', abrirCheckoutModal);
    btnPagar.addEventListener('click', abrirCheckoutModal);
    console.log('Botón de continuar inicializado correctamente');
  }
}

// Inicializar checkout
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    inicializarCheckout();
    modificarBotonPagar();
  });
} else {
  inicializarCheckout();
  modificarBotonPagar();
}