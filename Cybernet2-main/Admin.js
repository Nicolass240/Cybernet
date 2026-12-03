const API_ADMIN = 'http://54.88.200.53:3000';

document.addEventListener('alpine:init', () => {
    Alpine.data('administrador', () => ({
        equipos: [],
        encargados: [{ id: 1, nombre: 'Carlos Gómez', correo: 'carlos@cybernet.cl', activo: true }],
        clientes: [],
        formularioEquipo: { codigo: '', precio: '', estado: 'disponible' },
        formularioEncargado: { nombre: '', correo: '', password: '' },
        formularioCliente: { nombre: '', correo: '' },
        equipoEnEdicion: null,
        encargadoEnEdicion: null,
        clienteEnEdicion: null,
        siguienteIdEncargado: 2,
        busquedas: { equipos: '', encargados: '', clientes: '' },
        ordenes: {
            equipos: { campo: 'codigo', direccion: 1 },
            encargados: { campo: 'nombre', direccion: 1 },
            clientes: { campo: 'nombre', direccion: 1 }
        },
        mensaje: '',
        totalSesiones: 12,
        ingresosTotales: 120000,

        idOf: x => x?._id ?? x?.id ?? '',
        pedir: (ruta, opts = {}) => fetch(`${API_ADMIN}${ruta}`, {
            headers: { 'Content-Type': 'application/json' },
            ...opts,
            body: opts.body ? JSON.stringify(opts.body) : undefined
        }),

        async init() {
            try {
                const [rEq, rCl] = await Promise.all([this.pedir('/api/equipos'), this.pedir('/api/clientes')]);
                if (rEq.ok) this.equipos = await rEq.json();
                if (rCl.ok) this.clientes = await rCl.json();
            } catch {
                this.mensaje = 'No se pudo conectar con el servidor en AWS.';
            }
        },

        get equiposVisibles() { return this.filtrarYOrdenar('equipos', ['codigo', 'estado']); },
        get encargadosVisibles() { return this.filtrarYOrdenar('encargados', ['nombre', 'correo']); },
        get clientesVisibles() { return this.filtrarYOrdenar('clientes', ['nombre', 'correo']); },

        filtrarYOrdenar(tipo, campos) {
            const q = this.busquedas[tipo].trim().toLocaleLowerCase();
            const ord = this.ordenes[tipo];
            return this[tipo]
                .filter(item => campos.some(c => String(item[c]).toLocaleLowerCase().includes(q)))
                .sort((a, b) => {
                    const cmp = typeof a[ord.campo] === 'number'
                        ? a[ord.campo] - b[ord.campo]
                        : String(a[ord.campo]).localeCompare(String(b[ord.campo]), 'es', { sensitivity: 'base' });
                    return cmp * ord.direccion;
                });
        },

        ordenarTabla(tipo, campo) {
            const ord = this.ordenes[tipo];
            ord.direccion = ord.campo === campo ? ord.direccion * -1 : 1;
            ord.campo = campo;
        },

        cancelarEquipo() {
            this.formularioEquipo = { codigo: '', precio: '', estado: 'disponible' };
            this.equipoEnEdicion = null;
        },

        editarEquipo(eq) {
            this.formularioEquipo = { codigo: eq.codigo, precio: eq.precio, estado: eq.estado };
            this.equipoEnEdicion = this.idOf(eq);
            this.mensaje = '';
            document.getElementById('codigo-pc')?.focus();
        },

        async guardarEquipo() {
            const codigo = this.formularioEquipo.codigo.trim().toUpperCase();
            const datos = { codigo, precio: Number(this.formularioEquipo.precio), estado: this.formularioEquipo.estado };
            const editando = this.equipoEnEdicion !== null;
            try {
                const res = await this.pedir(editando ? `/api/equipos/${this.equipoEnEdicion}` : '/api/equipos', {
                    method: editando ? 'PUT' : 'POST',
                    body: datos
                });
                const data = await res.json();
                if (!res.ok) return (this.mensaje = data.error || 'No se pudo guardar el equipo.');
                if (editando) {
                    const i = this.equipos.findIndex(x => String(this.idOf(x)) === String(this.equipoEnEdicion));
                    if (i !== -1) this.equipos[i] = data;
                    this.mensaje = 'Equipo actualizado.';
                } else {
                    this.equipos.push(data);
                    this.mensaje = 'Equipo agregado.';
                }
                this.cancelarEquipo();
            } catch { this.mensaje = 'Error de red al guardar equipo.'; }
        },

        async eliminarEquipo(eq) {
            if (!confirm(`¿Eliminar el equipo ${eq.codigo}?`)) return;
            const id = this.idOf(eq);
            try {
                const res = await this.pedir(`/api/equipos/${id}`, { method: 'DELETE' });
                const data = await res.json();
                if (!res.ok) return (this.mensaje = data.error || 'No se pudo eliminar el equipo.');
                this.equipos = this.equipos.filter(x => String(this.idOf(x)) !== String(id));
                if (String(this.equipoEnEdicion) === String(id)) this.cancelarEquipo();
                this.mensaje = `Equipo ${eq.codigo} eliminado.`;
            } catch { this.mensaje = 'Error de red al eliminar equipo.'; }
        },

        editarEncargado(enc) {
            this.formularioEncargado = { nombre: enc.nombre, correo: enc.correo, password: '' };
            this.encargadoEnEdicion = enc.id;
            this.mensaje = '';
            document.getElementById('nombre-user')?.focus();
        },

        cancelarEncargado() {
            this.formularioEncargado = { nombre: '', correo: '', password: '' };
            this.encargadoEnEdicion = null;
        },

        guardarEncargado() {
            const nombre = this.formularioEncargado.nombre.trim();
            const correo = this.formularioEncargado.correo.trim();
            if (this.encargados.some(x => x.correo.toLowerCase() === correo.toLowerCase() && x.id !== this.encargadoEnEdicion)) {
                return (this.mensaje = 'Ya existe una cuenta con ese correo.');
            }
            if (this.encargadoEnEdicion !== null) {
                Object.assign(this.encargados.find(x => x.id === this.encargadoEnEdicion), { nombre, correo });
                this.mensaje = 'Cuenta de encargado actualizada.';
            } else {
                this.encargados.push({ id: this.siguienteIdEncargado++, nombre, correo, activo: true });
                this.mensaje = 'Cuenta de encargado agregada.';
            }
            this.cancelarEncargado();
        },

        eliminarEncargado(enc) {
            if (!confirm(`¿Eliminar la cuenta de ${enc.nombre}?`)) return;
            this.encargados = this.encargados.filter(x => x.id !== enc.id);
            if (this.encargadoEnEdicion === enc.id) this.cancelarEncargado();
            this.mensaje = `Cuenta de ${enc.nombre} eliminada.`;
        },

        editarCliente(cl) {
            this.formularioCliente = { nombre: cl.nombre, correo: cl.correo };
            this.clienteEnEdicion = this.idOf(cl);
            this.mensaje = '';
            document.getElementById('nombre-admin-cliente')?.focus();
        },

        cancelarCliente() {
            this.formularioCliente = { nombre: '', correo: '' };
            this.clienteEnEdicion = null;
        },

        async guardarCliente() {
            const nombre = this.formularioCliente.nombre.trim();
            const correo = this.formularioCliente.correo.trim();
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
                    this.mensaje = 'Cliente actualizado.';
                } else {
                    this.clientes.push(data);
                    this.mensaje = 'Cliente agregado.';
                }
                this.cancelarCliente();
            } catch { this.mensaje = 'Error de red al guardar cliente.'; }
        },

        async eliminarCliente(cl) {
            if (!confirm(`¿Eliminar al cliente ${cl.nombre}?`)) return;
            const id = this.idOf(cl);
            try {
                const res = await this.pedir(`/api/clientes/${id}`, { method: 'DELETE' });
                const data = await res.json();
                if (!res.ok) return (this.mensaje = data.error || 'No se pudo eliminar el cliente.');
                this.clientes = this.clientes.filter(x => String(this.idOf(x)) !== String(id));
                if (String(this.clienteEnEdicion) === String(id)) this.cancelarCliente();
                this.mensaje = `Cliente ${cl.nombre} eliminado.`;
            } catch { this.mensaje = 'Error de red al eliminar cliente.'; }
        },

        formatoPrecio: p => new Intl.NumberFormat('es-CL').format(p)
    }));
});