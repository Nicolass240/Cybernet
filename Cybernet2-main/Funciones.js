document.addEventListener('alpine:init', () => {
    Alpine.data('encargado', () => ({
        equipos: [
            { codigo: 'PC-01', ubicacion: 'Zona A', estado: 'disponible' },
            { codigo: 'PC-02', ubicacion: 'Zona A', estado: 'disponible' },
            { codigo: 'PC-03', ubicacion: 'Zona B', estado: 'reservado' },
            { codigo: 'PC-04', ubicacion: 'Zona B', estado: 'deshabilitado' },
            { codigo: 'PC-05', ubicacion: 'Zona C', estado: 'disponible' },
            { codigo: 'PC-06', ubicacion: 'Zona C', estado: 'disponible' }
        ],
        clientes: [
            { id: 1, nombre: 'Juan Pérez', correo: 'juan.perez@email.com' },
            { id: 2, nombre: 'María González', correo: 'maria.g@email.com' }
        ],
        historial: [
            { fecha: '2026-09-13', cliente: 'Juan Pérez', equipo: 'PC-01', duracion: '2 hrs', total: 3000 },
            { fecha: '2026-09-13', cliente: 'María González', equipo: 'PC-03', duracion: '1 hr', total: 1500 }
        ],
        historialClientes: {
            'Juan Pérez': [
                { equipo: 'PC-01', fecha: '2026-09-10', duracion: '2 horas' },
                { equipo: 'PC-04', fecha: '2026-09-12', duracion: '1 hora 30 min' }
            ],
            'María González': [
                { equipo: 'PC-03', fecha: '2026-09-11', duracion: '45 minutos' },
                { equipo: 'PC-02', fecha: '2026-09-13', duracion: '3 horas' }
            ]
        },
        sesionesActivas: [],
        cobrosPendientes: [],
        ordenClientes: { campo: 'nombre', direccion: 1 },
        ordenHistorial: { campo: 'fecha', direccion: -1 },
        pcSeleccionada: '',
        clienteSeleccionado: '',
        cobroSeleccionadoId: '',
        recaudadoHoy: 45000,
        tarifaPorHora: 1500,
        serviciosExtras: 500,
        segundosTranscurridos: 0,
        busquedaCliente: '',
        busquedaHistorial: '',
        formularioClienteAbierto: false,
        formularioCliente: { nombre: '', correo: '' },
        clienteEnEdicion: null,
        siguienteClienteId: 3,
        siguienteSesionId: 1,
        mensaje: '',
        historialAbierto: false,
        historialClienteNombre: '',
        historialCliente: [],
        intervaloReloj: null,

        init() {
            this.pcSeleccionada = this.equiposDisponibles[0]?.codigo ?? '';
            this.clienteSeleccionado = this.clientes[0]?.id ?? '';
            this.intervaloReloj = window.setInterval(() => {
                this.sesionesActivas.forEach(sesion => sesion.segundos++);
            }, 1000);
        },

        destroy() {
            window.clearInterval(this.intervaloReloj);
        },

        get equiposDisponibles() {
            return this.equipos.filter(equipo => equipo.estado === 'disponible');
        },

        get clientesFiltrados() {
            const busqueda = this.busquedaCliente.trim().toLocaleLowerCase();
            const clientes = this.clientes.filter(cliente =>
                `${cliente.nombre} ${cliente.correo}`.toLocaleLowerCase().includes(busqueda)
            );
            return this.ordenarElementos(clientes, this.ordenClientes);
        },

        get historialFiltrado() {
            const busqueda = this.busquedaHistorial.trim().toLocaleLowerCase();
            const sesiones = this.historial.filter(sesion =>
                `${sesion.fecha} ${sesion.cliente} ${sesion.equipo} ${sesion.duracion}`
                    .toLocaleLowerCase()
                    .includes(busqueda)
            );
            return this.ordenarElementos(sesiones, this.ordenHistorial);
        },

        get cobroActual() {
            return this.cobrosPendientes.find(cobro => String(cobro.id) === String(this.cobroSeleccionadoId)) ?? null;
        },

        get sesionesActivasCount() {
            return this.sesionesActivas.length;
        },

        ordenarElementos(elementos, orden) {
            return elementos.sort((a, b) => {
                const valorA = a[orden.campo];
                const valorB = b[orden.campo];
                const comparacion = typeof valorA === 'number'
                    ? valorA - valorB
                    : String(valorA).localeCompare(String(valorB), 'es', { sensitivity: 'base' });

                return comparacion * orden.direccion;
            });
        },

        ordenarTabla(tipo, campo) {
            const orden = tipo === 'clientes' ? this.ordenClientes : this.ordenHistorial;
            orden.direccion = orden.campo === campo ? orden.direccion * -1 : 1;
            orden.campo = campo;
        },

        formatoPrecio(monto) {
            return new Intl.NumberFormat('es-CL').format(monto);
        },

        formatoReloj(segundos) {
            const horas = String(Math.floor(segundos / 3600)).padStart(2, '0');
            const minutos = String(Math.floor((segundos % 3600) / 60)).padStart(2, '0');
            const restantes = String(segundos % 60).padStart(2, '0');
            return `${horas}:${minutos}:${restantes}`;
        },

        textoEstado(estado) {
            return {
                disponible: 'Disponible',
                ocupado: 'Ocupado',
                reservado: 'Reservado',
                deshabilitado: 'Fuera de Servicio'
            }[estado];
        },

        iniciarSesion() {
            const equipo = this.equipos.find(item => item.codigo === this.pcSeleccionada);
            const cliente = this.clientes.find(item => String(item.id) === String(this.clienteSeleccionado));

            if (!equipo || !cliente) {
                this.mensaje = 'Selecciona un equipo disponible y un cliente.';
                return;
            }

            if (equipo.estado !== 'disponible') {
                this.mensaje = `El equipo ${equipo.codigo} no está disponible.`;
                return;
            }

            equipo.estado = 'ocupado';
            this.sesionesActivas.push({
                id: this.siguienteSesionId++,
                clienteId: cliente.id,
                cliente: cliente.nombre,
                equipo: equipo.codigo,
                segundos: 0
            });
            this.pcSeleccionada = this.equiposDisponibles[0]?.codigo ?? '';
            this.mensaje = `Sesión iniciada correctamente en ${equipo.codigo}.`;
        },

        finalizarSesion(sesion) {
            if (!window.confirm(`¿Desea finalizar la sesión de ${sesion.cliente} en ${sesion.equipo}?`)) {
                return;
            }

            const minutos = Math.max(1, Math.ceil(sesion.segundos / 60));
            const tarifa = Math.round((minutos / 60) * this.tarifaPorHora);
            const cobro = {
                id: sesion.id,
                clienteId: sesion.clienteId,
                cliente: sesion.cliente,
                equipo: sesion.equipo,
                minutos,
                tarifa,
                extras: this.serviciosExtras,
                total: tarifa + this.serviciosExtras
            };
            const equipo = this.equipos.find(item => item.codigo === sesion.equipo);

            if (equipo) {
                equipo.estado = 'disponible';
            }

            this.sesionesActivas = this.sesionesActivas.filter(item => item.id !== sesion.id);
            this.cobrosPendientes.push(cobro);
            this.cobroSeleccionadoId = String(cobro.id);
            this.mensaje = `Sesión de ${sesion.cliente} finalizada. El cobro está listo.`;
        },

        formatoDuracion(minutos) {
            if (minutos < 60) {
                return `${minutos} min`;
            }

            const horas = Math.floor(minutos / 60);
            const restantes = minutos % 60;
            return restantes ? `${horas} hr ${restantes} min` : `${horas} hr`;
        },

        cobrarSesion() {
            const cobro = this.cobroActual;

            if (!cobro) {
                this.mensaje = 'No hay ninguna sesión pendiente de cobro.';
                return;
            }

            this.recaudadoHoy += cobro.total;
            this.historial.unshift({
                fecha: this.fechaLocal(),
                cliente: cobro.cliente,
                equipo: cobro.equipo,
                duracion: this.formatoDuracion(cobro.minutos),
                total: cobro.total
            });
            this.cobrosPendientes = this.cobrosPendientes.filter(item => item.id !== cobro.id);
            this.cobroSeleccionadoId = this.cobrosPendientes.length
                ? String(this.cobrosPendientes[0].id)
                : '';
            this.mensaje = `Cobro realizado por $${this.formatoPrecio(cobro.total)}.`;
        },

        fechaLocal() {
            const hoy = new Date();
            const anio = hoy.getFullYear();
            const mes = String(hoy.getMonth() + 1).padStart(2, '0');
            const dia = String(hoy.getDate()).padStart(2, '0');
            return `${anio}-${mes}-${dia}`;
        },

        guardarCliente() {
            const nombre = this.formularioCliente.nombre.trim();
            const correo = this.formularioCliente.correo.trim();

            if (!nombre || !correo) {
                this.mensaje = 'Ingresa el nombre y el correo del cliente.';
                return;
            }

            if (this.clientes.some(cliente =>
                cliente.correo.toLowerCase() === correo.toLowerCase() &&
                cliente.id !== this.clienteEnEdicion
            )) {
                this.mensaje = 'Ya existe un cliente con ese correo.';
                return;
            }

            if (this.clienteEnEdicion !== null) {
                const cliente = this.clientes.find(item => item.id === this.clienteEnEdicion);
                Object.assign(cliente, { nombre, correo });
                this.mensaje = `Cliente "${nombre}" actualizado.`;
            } else {
                const cliente = { id: this.siguienteClienteId++, nombre, correo };
                this.clientes.push(cliente);
                this.clienteSeleccionado = cliente.id;
                this.mensaje = `Cliente "${nombre}" registrado exitosamente.`;
            }

            this.cancelarCliente();
        },

        editarCliente(cliente) {
            this.formularioCliente = { nombre: cliente.nombre, correo: cliente.correo };
            this.clienteEnEdicion = cliente.id;
            this.formularioClienteAbierto = true;
            this.mensaje = '';
            document.getElementById('nombre-cliente').focus();
        },

        cancelarCliente() {
            this.formularioCliente = { nombre: '', correo: '' };
            this.clienteEnEdicion = null;
            this.formularioClienteAbierto = false;
        },

        eliminarCliente(cliente) {
            const tieneSesionActiva = this.sesionesActivas.some(sesion => sesion.clienteId === cliente.id);
            const tieneCobroPendiente = this.cobrosPendientes.some(cobro => cobro.clienteId === cliente.id);

            if (tieneSesionActiva || tieneCobroPendiente) {
                this.mensaje = 'No puedes eliminar un cliente con sesiones activas o cobros pendientes.';
                return;
            }

            if (!window.confirm(`¿Eliminar al cliente ${cliente.nombre}?`)) {
                return;
            }

            this.clientes = this.clientes.filter(item => item.id !== cliente.id);
            if (String(this.clienteSeleccionado) === String(cliente.id)) {
                this.clienteSeleccionado = this.clientes[0]?.id ?? '';
            }
            this.mensaje = `Cliente ${cliente.nombre} eliminado.`;
        },

        abrirHistorial(cliente) {
            this.historialClienteNombre = cliente.nombre;
            this.historialCliente = this.historialClientes[cliente.nombre] ?? [];
            this.historialAbierto = true;
        },

        cerrarHistorial() {
            this.historialAbierto = false;
        }
    }));
});
