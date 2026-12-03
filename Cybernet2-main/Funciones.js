const API = 'http://54.88.200.53:3000';

document.addEventListener('alpine:init', () => {
    Alpine.data('encargado', () => ({
        equipos: [],
        clientes: [],
        historial: [],
        historialClientes: {},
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
        busquedaCliente: '',
        busquedaHistorial: '',
        formularioClienteAbierto: false,
        formularioCliente: { nombre: '', correo: '' },
        clienteEnEdicion: null,
        siguienteSesionId: 1,
        mensaje: '',
        historialAbierto: false,
        historialClienteNombre: '',
        historialCliente: [],
        intervaloReloj: null,

        idOf: x => x?._id ?? x?.id ?? '',
        pedir: (ruta, opts = {}) => fetch(`${API}${ruta}`, {
            headers: { 'Content-Type': 'application/json' },
            ...opts,
            body: opts.body ? JSON.stringify(opts.body) : undefined
        }),

        async init() {
            await this.cargarDatos();
            this.intervaloReloj = setInterval(() => {
                this.sesionesActivas.forEach(s => s.segundos++);
            }, 1000);
        },

        destroy() { clearInterval(this.intervaloReloj); },

        async cargarDatos() {
            try {
                const [rEq, rCl] = await Promise.all([this.pedir('/api/equipos'), this.pedir('/api/clientes')]);
                if (rEq.ok) {
                    this.equipos = await rEq.json();
                    this.pcSeleccionada = this.equiposDisponibles[0]?.codigo ?? '';
                }
                if (rCl.ok) {
                    this.clientes = await rCl.json();
                    this.clienteSeleccionado = this.clientes[0] ? String(this.idOf(this.clientes[0])) : '';
                }
            } catch {
                this.mensaje = 'No se pudo conectar con el servidor en AWS.';
            }
        },

        get equiposDisponibles() { return this.equipos.filter(e => e.estado === 'disponible'); },
        get sesionesActivasCount() { return this.sesionesActivas.length; },
        get cobroActual() {
            return this.cobrosPendientes.find(c => String(this.idOf(c)) === String(this.cobroSeleccionadoId)) ?? null;
        },

        get clientesFiltrados() {
            const q = this.busquedaCliente.trim().toLocaleLowerCase();
            return this.ordenar(
                this.clientes.filter(c => `${c.nombre} ${c.correo}`.toLocaleLowerCase().includes(q)),
                this.ordenClientes
            );
        },

        get historialFiltrado() {
            const q = this.busquedaHistorial.trim().toLocaleLowerCase();
            return this.ordenar(
                this.historial.filter(s => `${s.fecha} ${s.cliente} ${s.equipo} ${s.duracion}`.toLocaleLowerCase().includes(q)),
                this.ordenHistorial
            );
        },

        ordenar(lista, orden) {
            return lista.sort((a, b) => {
                const cmp = typeof a[orden.campo] === 'number'
                    ? a[orden.campo] - b[orden.campo]
                    : String(a[orden.campo]).localeCompare(String(b[orden.campo]), 'es', { sensitivity: 'base' });
                return cmp * orden.direccion;
            });
        },

        ordenarTabla(tipo, campo) {
            const ord = tipo === 'clientes' ? this.ordenClientes : this.ordenHistorial;
            ord.direccion = ord.campo === campo ? ord.direccion * -1 : 1;
            ord.campo = campo;
        },

        formatoPrecio: n => new Intl.NumberFormat('es-CL').format(n),
        formatoReloj(seg) {
            const p = v => String(Math.floor(v)).padStart(2, '0');
            return `${p(seg / 3600)}:${p((seg % 3600) / 60)}:${p(seg % 60)}`;
        },
        formatoDuracion(min) {
            if (min < 60) return `${min} min`;
            const h = Math.floor(min / 60), r = min % 60;
            return r ? `${h} hr ${r} min` : `${h} hr`;
        },
        textoEstado: e => ({ disponible: 'Disponible', ocupado: 'Ocupado', reservado: 'Reservado', deshabilitado: 'Fuera de Servicio' }[e] || e),
        fechaLocal: () => new Date().toISOString().slice(0, 10),

        async iniciarSesion() {
            const eq = this.equipos.find(x => x.codigo === this.pcSeleccionada);
            const cl = this.clientes.find(x => String(this.idOf(x)) === String(this.clienteSeleccionado));
            if (!eq || !cl || eq.estado !== 'disponible') {
                this.mensaje = 'Selecciona un equipo disponible y un cliente.';
                return;
            }
            try {
                const res = await this.pedir('/api/sesiones/iniciar', {
                    method: 'POST',
                    body: { equipo: eq.codigo, cliente: cl.nombre, clienteId: this.idOf(cl) }
                });
                const data = await res.json();
                if (!res.ok) return (this.mensaje = data.error || 'No se pudo iniciar la sesión.');
                eq.estado = 'ocupado';
                this.sesionesActivas.push({ id: this.idOf(data) || this.siguienteSesionId++, clienteId: this.idOf(cl), cliente: cl.nombre, equipo: eq.codigo, segundos: 0 });
                this.pcSeleccionada = this.equiposDisponibles[0]?.codigo ?? '';
                this.mensaje = `Sesión iniciada en ${eq.codigo}.`;
            } catch { this.mensaje = 'Error de red al iniciar sesión.'; }
        },

        async finalizarSesion(sesion) {
            if (!confirm(`¿Finalizar la sesión de ${sesion.cliente} en ${sesion.equipo}?`)) return;
            const minutos = Math.max(1, Math.ceil(sesion.segundos / 60));
            const tarifa = Math.round((minutos / 60) * this.tarifaPorHora);
            const id = this.idOf(sesion);
            try {
                let data = null;
                if (id) {
                    const res = await this.pedir(`/api/sesiones/${id}/finalizar`, {
                        method: 'PUT',
                        body: { minutos, tarifaPorHora: this.tarifaPorHora, extras: this.serviciosExtras }
                    });
                    data = await res.json();
                    if (!res.ok) return (this.mensaje = data.error || 'No se pudo finalizar la sesión.');
                }
                const cobro = {
                    id: this.idOf(data) || id, clienteId: sesion.clienteId, cliente: sesion.cliente,
                    equipo: sesion.equipo, minutos: data?.minutos ?? minutos, tarifa,
                    extras: this.serviciosExtras, total: data?.total ?? (tarifa + this.serviciosExtras)
                };
                const eq = this.equipos.find(x => x.codigo === sesion.equipo);
                if (eq) eq.estado = 'disponible';
                this.sesionesActivas = this.sesionesActivas.filter(x => this.idOf(x) !== id);
                this.cobrosPendientes.push(cobro);
                this.cobroSeleccionadoId = String(this.idOf(cobro));
                this.pcSeleccionada = this.equiposDisponibles[0]?.codigo ?? '';
                this.mensaje = `Sesión de ${sesion.cliente} finalizada.`;
            } catch { this.mensaje = 'Error de red al finalizar sesión.'; }
        },

        async cobrarSesion() {
            const cobro = this.cobroActual;
            if (!cobro) return (this.mensaje = 'No hay sesión pendiente de cobro.');
            const id = this.idOf(cobro);
            try {
                if (id) {
                    const res = await this.pedir(`/api/sesiones/${id}/cobrar`, { method: 'PUT' });
                    const data = await res.json();
                    if (!res.ok) return (this.mensaje = data.error || 'No se pudo cobrar.');
                }
                this.recaudadoHoy += cobro.total;
                this.historial.unshift({ fecha: this.fechaLocal(), cliente: cobro.cliente, equipo: cobro.equipo, duracion: this.formatoDuracion(cobro.minutos), total: cobro.total });
                this.cobrosPendientes = this.cobrosPendientes.filter(x => this.idOf(x) !== id);
                this.cobroSeleccionadoId = this.cobrosPendientes[0] ? String(this.idOf(this.cobrosPendientes[0])) : '';
                this.mensaje = `Cobro realizado por $${this.formatoPrecio(cobro.total)}.`;
            } catch { this.mensaje = 'Error de red al cobrar sesión.'; }
        },

        async guardarCliente() {
            const nombre = this.formularioCliente.nombre.trim();
            const correo = this.formularioCliente.correo.trim();
            if (!nombre || !correo) return (this.mensaje = 'Ingresa nombre y correo.');
            const editando = this.clienteEnEdicion !== null;
            try {
                const res = await this.pedir(editando ? `/api/clientes/${this.clienteEnEdicion}` : '/api/clientes', {
                    method: editando ? 'PUT' : 'POST',
                    body: { nombre, correo }
                });
                const data = await res.json();
                if (!res.ok) return (this.mensaje = data.error || 'No se pudo guardar el cliente.');
                if (editando) {
                    const i = this.clientes.findIndex(x => String(this.idOf(x)) === String(this.clienteEnEdicion));
                    if (i !== -1) this.clientes[i] = data;
                    this.mensaje = `Cliente "${nombre}" actualizado.`;
                } else {
                    this.clientes.push(data);
                    this.clienteSeleccionado = String(this.idOf(data));
                    this.mensaje = `Cliente "${nombre}" registrado.`;
                }
                this.cancelarCliente();
            } catch { this.mensaje = 'Error de red al guardar cliente.'; }
        },

        editarCliente(c) {
            this.formularioCliente = { nombre: c.nombre, correo: c.correo };
            this.clienteEnEdicion = this.idOf(c);
            this.formularioClienteAbierto = true;
            this.mensaje = '';
            document.getElementById('nombre-cliente')?.focus();
        },

        cancelarCliente() {
            this.formularioCliente = { nombre: '', correo: '' };
            this.clienteEnEdicion = null;
            this.formularioClienteAbierto = false;
        },

        async eliminarCliente(c) {
            const id = this.idOf(c);
            if (this.sesionesActivas.some(s => String(s.clienteId) === String(id)) || this.cobrosPendientes.some(x => String(x.clienteId) === String(id))) {
                return (this.mensaje = 'No puedes eliminar un cliente con sesión activa o cobro pendiente.');
            }
            if (!confirm(`¿Eliminar a ${c.nombre}?`)) return;
            try {
                const res = await this.pedir(`/api/clientes/${id}`, { method: 'DELETE' });
                const data = await res.json();
                if (!res.ok) return (this.mensaje = data.error || 'No se pudo eliminar.');
                this.clientes = this.clientes.filter(x => String(this.idOf(x)) !== String(id));
                if (String(this.clienteSeleccionado) === String(id)) {
                    this.clienteSeleccionado = this.clientes[0] ? String(this.idOf(this.clientes[0])) : '';
                }
                this.mensaje = `Cliente ${c.nombre} eliminado.`;
            } catch { this.mensaje = 'Error de red al eliminar cliente.'; }
        },

        abrirHistorial(c) {
            this.historialClienteNombre = c.nombre;
            this.historialCliente = this.historialClientes[c.nombre] ?? [];
            this.historialAbierto = true;
        },

        cerrarHistorial() { this.historialAbierto = false; }
    }));
});