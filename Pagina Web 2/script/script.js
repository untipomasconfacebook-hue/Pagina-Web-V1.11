// Variable global para almacenar los productos
let productos = [];

// Función para cargar productos desde XML
async function cargarProductosDesdeXML() {
    try {
        const response = await fetch('../data/productos.xml');
        
        if (!response.ok) {
            throw new Error('No se pudo cargar el archivo XML');
        }
        
        const xmlText = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
        
        // Verificar si hay errores en el XML
        const errorNode = xmlDoc.querySelector('parsererror');
        if (errorNode) {
            throw new Error('Error en el formato XML: ' + errorNode.textContent);
        }
        
        // Convertir XML a array de productos
        const productosNodes = xmlDoc.querySelectorAll('producto');
        productos = [];
        
        productosNodes.forEach(productoNode => {
            const producto = {
                id: parseInt(productoNode.querySelector('id').textContent),
                nombre: productoNode.querySelector('nombre').textContent,
                precio: parseFloat(productoNode.querySelector('precio').textContent),
                descripcion: productoNode.querySelector('descripcion').textContent,
                categoria: productoNode.querySelector('categoria').textContent,
                imagen: productoNode.querySelector('imagen').textContent
            };
            productos.push(producto);
        });
        
        console.log(`✅ ${productos.length} productos cargados desde XML`);
        return productos;
        
    } catch (error) {
        console.error('❌ Error cargando productos:', error);
        mostrarNotificacion('Error cargando productos: ' + error.message, 'error');
        return [];
    }
}

// Función para cargar productos en la página
async function cargarProductos() {
    const grid = document.getElementById('gridProductos');
    
    if (!grid) {
        console.error('No se encontró el grid de productos');
        return;
    }
    
    // Mostrar mensaje de carga
    grid.innerHTML = '<div class="cargando">Cargando productos...</div>';
    
    // Cargar productos desde XML
    await cargarProductosDesdeXML();
    
    // Si no se cargaron productos, mostrar error
    if (productos.length === 0) {
        grid.innerHTML = `
            <div class="error-carga">
                <p>No se pudieron cargar los productos</p>
                <button onclick="cargarProductos()" class="btn-primario">Reintentar</button>
            </div>
        `;
        return;
    }
    
    // Renderizar productos
    grid.innerHTML = productos.map(producto => `
        <div class="producto-card" data-categoria="${producto.categoria}">
            <div class="producto-imagen">
                <img src="${producto.imagen}" alt="${producto.nombre}" 
                     onerror="this.src='https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=300&fit=crop'">
            </div>
            <h3 class="producto-titulo">${producto.nombre}</h3>
            <p class="producto-descripcion">${producto.descripcion}</p>
            <div class="producto-precio">$${producto.precio.toFixed(2)}</div>
            <button class="btn-comprar" onclick="agregarAlCarrito(${producto.id})">
                Agregar al Carrito
            </button>
        </div>
    `).join('');
}

// Carrito de compras
let carrito = [];

// Función para agregar productos al carrito
function agregarAlCarrito(productoId) {
    const producto = productos.find(p => p.id === productoId);
    
    if (!producto) {
        mostrarNotificacion('Producto no encontrado', 'error');
        return;
    }
    
    // Validar que el precio sea un número válido
    if (typeof producto.precio !== 'number' || producto.precio <= 0) {
        mostrarNotificacion('Precio del producto inválido', 'error');
        return;
    }
    
    const itemExistente = carrito.find(item => item.id === productoId);
    
    if (itemExistente) {
        itemExistente.cantidad++;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1
        });
    }
    
    actualizarCarrito();
    mostrarNotificacion(`${producto.nombre} agregado al carrito`);
}

// Función para eliminar productos del carrito
function eliminarDelCarrito(productoId) {
    carrito = carrito.filter(item => item.id !== productoId);
    actualizarCarrito();
    mostrarNotificacion('Producto eliminado del carrito');
}

// Función para actualizar la visualización del carrito
function actualizarCarrito() {
    const contador = document.getElementById('contadorCarrito');
    const lista = document.getElementById('listaCarrito');
    const total = document.getElementById('totalCarrito');
    
    // Actualizar contador
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    if (contador) contador.textContent = totalItems;
    
    // Actualizar lista
    if (lista) {
        if (carrito.length === 0) {
            lista.innerHTML = '<p class="carrito-vacio">Tu carrito está vacío</p>';
        } else {
            lista.innerHTML = carrito.map(item => `
                <div class="item-carrito">
                    <div class="item-info">
                        <div class="item-nombre">${item.nombre}</div>
                        <div class="item-precio">$${item.precio.toFixed(2)} x ${item.cantidad}</div>
                    </div>
                    <button class="eliminar-item" onclick="eliminarDelCarrito(${item.id})">
                        Eliminar
                    </button>
                </div>
            `).join('');
        }
    }
    
    // Actualizar total
    const totalPrecio = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    if (total) total.textContent = totalPrecio.toFixed(2);
}

// Función para filtrar productos por categoría
function filtrarProductos(categoria) {
    const categoriasValidas = ['todos', 'vehiculos', 'energia', 'tecnologia', 'Si'];
    
    if (!categoriasValidas.includes(categoria)) {
        console.error('Categoría no válida:', categoria);
        return;
    }
    
    const productosElements = document.querySelectorAll('.producto-card');
    const botones = document.querySelectorAll('.filtro-btn');
    
    // Actualizar botones activos
    botones.forEach(boton => {
        boton.classList.remove('activo');
    });
    event.target.classList.add('activo');
    
    // Filtrar productos
    productosElements.forEach(producto => {
        if (categoria === 'todos' || producto.dataset.categoria === categoria) {
            producto.style.display = 'block';
        } else {
            producto.style.display = 'none';
        }
    });
}

// Funciones para manejar modales
function abrirModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function cerrarModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Función para proceder al pago
function procederPago() {
    if (carrito.length === 0) {
        mostrarNotificacion('Tu carrito está vacío', 'error');
        return;
    }
    
    // Simular proceso de pago
    mostrarNotificacion('Redirigiendo al pago...');
    
    setTimeout(() => {
        abrirModal('modalLogin');
    }, 1000);
}

// Función para mostrar notificaciones
function mostrarNotificacion(mensaje, tipo = 'exito') {
    // Crear notificación
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion ${tipo}`;
    notificacion.textContent = mensaje;
    
    document.body.appendChild(notificacion);
    
    // Mostrar
    setTimeout(() => notificacion.classList.add('mostrar'), 100);
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        notificacion.classList.remove('mostrar');
        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.parentNode.removeChild(notificacion);
            }
        }, 300);
    }, 3000);
}

// Configurar todos los event listeners
function configurarEventListeners() {
    // Carrito
    const abrirCarritoBtn = document.getElementById('abrirCarrito');
    const cerrarCarritoBtn = document.getElementById('cerrarCarrito');
    
    if (abrirCarritoBtn) {
        abrirCarritoBtn.addEventListener('click', () => abrirModal('modalCarrito'));
    }
    
    if (cerrarCarritoBtn) {
        cerrarCarritoBtn.addEventListener('click', () => cerrarModal('modalCarrito'));
    }
    
    // Login
    const cerrarLoginBtn = document.getElementById('cerrarLogin');
    if (cerrarLoginBtn) {
        cerrarLoginBtn.addEventListener('click', () => cerrarModal('modalLogin'));
    }
    
    // Formulario de login
    const formLogin = document.getElementById('formLogin');
    if (formLogin) {
        formLogin.addEventListener('submit', function(e) {
            e.preventDefault();
            const usuario = document.getElementById('usuario').value;
            const password = document.getElementById('password').value;
            
            // Validación de campos
            if (usuario.trim() === '' || password.trim() === '') {
                mostrarNotificacion('Usuario y contraseña son requeridos', 'error');
                return;
            }
            
            if (password.length < 6) {
                mostrarNotificacion('La contraseña debe tener al menos 6 caracteres', 'error');
                return;
            }
            
            // Simular login exitoso
            mostrarNotificacion(`Bienvenido ${usuario} a El Tesla 0.2!`);
            cerrarModal('modalLogin');
            formLogin.reset();
        });
    }
    
    // Cerrar modales al hacer clic fuera
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                cerrarModal(modal.id);
            }
        });
    });
}

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Inicializando El Tesla 0.2...');
    
    try {
        // Cargar productos desde XML
        await cargarProductos();
        
        // Configurar event listeners
        configurarEventListeners();
        
        // Actualizar carrito
        actualizarCarrito();
        
        console.log('El Tesla 0.2 listo!');
    } catch (error) {
        console.error('Error durante la inicialización:', error);
        mostrarNotificacion('Error al inicializar la aplicación', 'error');
    }
});

// Manejo global de errores
window.addEventListener('error', function(e) {
    console.error('Error capturado:', e.error);
    mostrarNotificacion('Ocurrió un error inesperado', 'error');
});

// Para desarrollo: exponer variables globales
if (typeof window !== 'undefined') {
    window.productos = productos;
    window.carrito = carrito;
}

console.log('Script de El Tesla 0.2 cargado correctamente');