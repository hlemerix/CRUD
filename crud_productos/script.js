document.addEventListener("DOMContentLoaded", () => {
    // Referencias a elementos del DOM
    const formProducto = document.getElementById("formProducto");
    const tablaProductos = document.getElementById("tablaProductos");
    const buscador = document.getElementById("buscador");
    const filtroEstado = document.getElementById("filtroEstado");
    const chkAgotado = document.getElementById("agotado");
    const inputCantidad = document.getElementById("cantidad");
    const btnCancelar = document.getElementById("btnCancelar");

    // Almacena los productos cargados desde el backend
    let listaProductos = [];

    // Sincroniza el switch "Marcar como agotado" con el campo de cantidad
    chkAgotado.addEventListener("change", () => {
        if (chkAgotado.checked) {
            inputCantidad.value = 0;
            inputCantidad.readOnly = true;
        } else {
            inputCantidad.readOnly = false;
            if (parseInt(inputCantidad.value) === 0 || inputCantidad.value === "") {
                inputCantidad.value = 1;
            }
        }
    });

    // Si la cantidad se escribe en 0 o menos, marca automáticamente el switch de agotado
    inputCantidad.addEventListener("input", () => {
        const val = parseInt(inputCantidad.value);
        chkAgotado.checked = (!isNaN(val) && val <= 0);
    });

    // Carga inicial de productos
    cargarProductos();

    // Consulta la API para obtener todos los productos
    async function cargarProductos() {
        try {
            const response = await fetch("registrar.php?accion=listar");
            const res = await response.json();

            if (res.status === "success" || res.success === true) {
                listaProductos = res.data || [];
                actualizarEstadisticas(listaProductos);
                renderizarTabla();
            }
        } catch (error) {
            console.error("Error cargando productos:", error);
        }
    }

    // Calcula y muestra las tarjetas de resumen del inventario
    function actualizarEstadisticas(productos) {
        const total = productos.length;
        const agotados = productos.filter(p => parseInt(p.agotado) === 1 || parseInt(p.cantidad) === 0).length;
        const disponibles = total - agotados;
        const valorTotal = productos.reduce((acc, p) => acc + (parseFloat(p.precio) * parseInt(p.cantidad)), 0);

        document.getElementById("statTotal").textContent = total;
        document.getElementById("statDisponibles").textContent = disponibles;
        document.getElementById("statAgotados").textContent = agotados;
        document.getElementById("statValor").textContent = `$${valorTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    // Filtra y dibuja las filas de la tabla de productos usando switch para el estado
    function renderizarTabla() {
        const texto = buscador.value.toLowerCase().trim();
        const estado = filtroEstado.value;

        const filtrados = listaProductos.filter(p => {
            const esAgotado = parseInt(p.agotado) === 1 || parseInt(p.cantidad) === 0;
            const coincideTexto =
                String(p.id).includes(texto) ||
                p.nombre.toLowerCase().includes(texto) ||
                (p.descripcion && p.descripcion.toLowerCase().includes(texto));

            let coincideEstado = true;
            switch (estado) {
                case "disponibles":
                    coincideEstado = !esAgotado;
                    break;
                case "agotados":
                    coincideEstado = esAgotado;
                    break;
                case "todos":
                default:
                    coincideEstado = true;
                    break;
            }

            return coincideEstado && coincideTexto;
        });

        tablaProductos.innerHTML = "";

        if (filtrados.length === 0) {
            tablaProductos.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-5 text-muted">
                        <i class="bi bi-inbox fs-2 d-block mb-2"></i>
                        No se encontraron productos para mostrar.
                    </td>
                </tr>`;
            return;
        }

        filtrados.forEach(p => {
            const esAgotado = parseInt(p.agotado) === 1 || parseInt(p.cantidad) === 0;
            const precioFormateado = parseFloat(p.precio).toFixed(2);

            const tr = document.createElement("tr");
            if (esAgotado) tr.classList.add("fila-agotada");

            tr.innerHTML = `
                <!-- Muestra el ID del producto -->
                <td class="fw-semibold text-secondary">#${p.id}</td>
                <td>
                    <div class="fw-semibold text-dark">${escapeHTML(p.nombre)}</div>
                    <div class="text-muted small text-truncate" style="max-width: 220px;">
                        ${p.descripcion ? escapeHTML(p.descripcion) : '<span class="fst-italic opacity-50">Sin descripción</span>'}
                    </div>
                </td>
                <td class="fw-semibold text-dark">$${precioFormateado}</td>
                <td class="text-center">
                    <span class="fw-bold ${esAgotado ? 'text-danger' : 'text-dark'}">${p.cantidad}</span>
                </td>
                <td class="text-center">
                    ${esAgotado
                        ? `<span class="badge badge-agotado"><i class="bi bi-x-circle me-1"></i>Agotado</span>`
                        : `<span class="badge badge-disponible"><i class="bi bi-check-circle me-1"></i>Disponible</span>`
                    }
                </td>
                <td class="text-end">
                    <div class="d-inline-flex gap-1">
                        <!-- Botón de acción rápida para marcar/desmarcar como agotado -->
                        <button class="btn action-btn ${esAgotado ? 'btn-outline-success' : 'btn-outline-warning'}" 
                                title="${esAgotado ? 'Marcar como Disponible' : 'Marcar como Agotado'}"
                                onclick="cambiarEstadoAgotado(${p.id}, ${esAgotado ? 0 : 1})">
                            <i class="bi ${esAgotado ? 'bi-bag-check' : 'bi-bag-x'}"></i>
                        </button>
                        <!-- Botón para cargar el producto en el formulario y editarlo -->
                        <button class="btn btn-outline-primary action-btn" title="Editar" onclick="editarProducto(${p.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <!-- Botón para eliminar el producto -->
                        <button class="btn btn-outline-danger action-btn" title="Eliminar" onclick="eliminarProducto(${p.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tablaProductos.appendChild(tr);
        });
    }

    // Envía el formulario para crear o actualizar un producto según la acción seleccionada
    formProducto.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData(formProducto);
        if (!chkAgotado.checked) {
            formData.set("agotado", "0");
        }

        const accionActual = document.getElementById("accionForm").value;

        try {
            const response = await fetch("registrar.php", {
                method: "POST",
                body: formData
            });
            const res = await response.json();

            if (res.status === "success" || res.success === true) {
                let tituloAlerta = "¡Listo!";
                switch (accionActual) {
                    case "actualizar":
                        tituloAlerta = "¡Actualizado!";
                        break;
                    case "registrar":
                    default:
                        tituloAlerta = "¡Registrado!";
                        break;
                }

                Swal.fire({
                    icon: "success",
                    title: tituloAlerta,
                    text: res.message,
                    timer: 1500,
                    showConfirmButton: false
                });
                resetearFormulario();
                cargarProductos();
            } else {
                const detalleErrores = Array.isArray(res.errors) && res.errors.length
                    ? res.errors.join("\n")
                    : res.message;
                Swal.fire("Error", detalleErrores, "error");
            }
        } catch (error) {
            Swal.fire("Error", "No se pudo conectar con el servidor.", "error");
        }
    });

    // Cambia directamente entre Agotado y Disponible desde la tabla
    window.cambiarEstadoAgotado = async (id, nuevoEstado) => {
        const formData = new FormData();
        formData.append("accion", "toggle_agotado");
        formData.append("id", id);
        formData.append("agotado", nuevoEstado);

        try {
            const response = await fetch("registrar.php", {
                method: "POST",
                body: formData
            });
            const res = await response.json();

            if (res.status === "success" || res.success === true) {
                const Toast = Swal.mixin({
                    toast: true,
                    position: "top-end",
                    showConfirmButton: false,
                    timer: 1800
                });
                Toast.fire({ icon: "success", title: res.message });
                cargarProductos();
            }
        } catch (error) {
            Swal.fire("Error", "No se pudo actualizar el estado.", "error");
        }
    };

    // Rellena el formulario con los datos del producto seleccionado para editar
    window.editarProducto = (id) => {
        const prod = listaProductos.find(p => parseInt(p.id) === id);
        if (!prod) return;

        document.getElementById("productoId").value = prod.id;
        document.getElementById("accionForm").value = "actualizar";
        document.getElementById("nombre").value = prod.nombre;
        document.getElementById("precio").value = prod.precio;
        document.getElementById("cantidad").value = prod.cantidad;
        document.getElementById("descripcion").value = prod.descripcion || "";

        const esAgotado = parseInt(prod.agotado) === 1 || parseInt(prod.cantidad) === 0;
        chkAgotado.checked = esAgotado;
        inputCantidad.readOnly = esAgotado;

        document.getElementById("formTitulo").innerHTML = `<i class="bi bi-pencil-square text-warning"></i> Editar Producto`;
        document.getElementById("btnGuardar").innerHTML = `<i class="bi bi-check-lg me-1"></i> Actualizar Producto`;
        btnCancelar.classList.remove("d-none");
    };

    // Solicita confirmación y elimina el producto seleccionado
    window.eliminarProducto = (id) => {
        Swal.fire({
            title: "¿Eliminar producto?",
            text: "Esta acción no se puede deshacer.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Sí, eliminar",
            cancelButtonText: "Cancelar"
        }).then(async (result) => {
            if (result.isConfirmed) {
                const formData = new FormData();
                formData.append("accion", "eliminar");
                formData.append("id", id);

                const response = await fetch("registrar.php", {
                    method: "POST",
                    body: formData
                });
                const res = await response.json();

                if (res.status === "success" || res.success === true) {
                    Swal.fire({ icon: "success", title: "Eliminado", text: res.message, timer: 1400, showConfirmButton: false });
                    cargarProductos();
                }
            }
        });
    };

    // Restaura el formulario a modo "Nuevo Producto"
    btnCancelar.addEventListener("click", resetearFormulario);
    buscador.addEventListener("input", renderizarTabla);
    filtroEstado.addEventListener("change", renderizarTabla);

    function resetearFormulario() {
        formProducto.reset();
        document.getElementById("productoId").value = "";
        document.getElementById("accionForm").value = "registrar";
        inputCantidad.readOnly = false;
        document.getElementById("formTitulo").innerHTML = `<i class="bi bi-plus-circle text-primary"></i> Nuevo Producto`;
        document.getElementById("btnGuardar").innerHTML = `<i class="bi bi-save me-1"></i> Guardar Producto`;
        btnCancelar.classList.add("d-none");
    }

    // Escapa caracteres especiales para prevenir inyección HTML (XSS) en la tabla
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, tag => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
        }[tag]));
    }
});