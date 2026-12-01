document.addEventListener('alpine:init', () => {
    Alpine.data('administrador', () => ({
        equipos: [
            { id: 1, codigo: 'PC-01', precio: 1500, estado: 'disponible' },
            { id: 2, codigo: 'PC-02', precio: 1500, estado: 'disponible' },
            { id: 3, codigo: 'PC-03', precio: 1500, estado: 'deshabilitado' },
            { id: 4, codigo: 'PC-04', precio: 1000, estado: 'deshabilitado' },
            { id: 5, codigo: 'PC-05', precio: 1500, estado: 'disponible' },
            { id: 6, codigo: 'PC-06', precio: 1500, estado: 'disponible' }
        ],
        encargados: [
            { id: 1, nombre: 'Carlos Gómez', correo: 'carlos@cybernet.cl', activo: true }
        ],
        clientes: [
            { id: 1, nombre: 'Juan Pérez', correo: 'juan.perez@email.com' },
            { id: 2, nombre: 'María González', correo: 'maria.g@email.com' }
        ],
        formularioEquipo: { codigo: '', precio: '', estado: 'disponible' },
        formularioEncargado: { nombre: '', correo: '', password: '' },
        formularioCliente: { nombre: '', correo: '' },
        equipoEnEdicion: null,
        encargadoEnEdicion: null,
        clienteEnEdicion: null,
        siguienteIdEquipo: 7,
        siguienteIdEncargado: 2,
        siguienteIdCliente: 3,
        busquedas: { equipos: '', encargados: '', clientes: '' },
        ordenes: {
            equipos: { campo: 'codigo', direccion: 1 },
            encargados: { campo: 'nombre', direccion: 1 },
            clientes: { campo: 'nombre', direccion: 1 }
        },
        mensaje: '',
        totalSesiones: 12,
        ingresosTotales: 120000,

        get equiposVisibles() {
            return this.filtrarYOrdenar('equipos', ['codigo', 'estado']);
        },

        get encargadosVisibles() {
            return this.filtrarYOrdenar('encargados', ['nombre', 'correo']);
        },

        get clientesVisibles() {
            return this.filtrarYOrdenar('clientes', ['nombre', 'correo']);
        },

        filtrarYOrdenar(tipo, camposBusqueda) {
            const busqueda = this.busquedas[tipo].trim().toLocaleLowerCase();
            const orden = this.ordenes[tipo];

            return this[tipo]
                .filter(item => camposBusqueda.some(campo =>
                    String(item[campo]).toLocaleLowerCase().includes(busqueda)
                ))
                .sort((a, b) => {
                    const valorA = a[orden.campo];
                    const valorB = b[orden.campo];
                    const comparacion = typeof valorA === 'number'
                        ? valorA - valorB
                        : String(valorA).localeCompare(String(valorB), 'es', { sensitivity: 'base' });

                    return comparacion * orden.direccion;
                });
        },

        ordenarTabla(tipo, campo) {
            const orden = this.ordenes[tipo];
            orden.direccion = orden.campo === campo ? orden.direccion * -1 : 1;
            orden.campo = campo;
        },

        cancelarEquipo() {
            this.formularioEquipo = { codigo: '', precio: '', estado: 'disponible' };
            this.equipoEnEdicion = null;
        },

        editarEquipo(equipo) {
            this.formularioEquipo = { codigo: equipo.codigo, precio: equipo.precio, estado: equipo.estado };
            this.equipoEnEdicion = equipo.id;
            this.mensaje = '';
            document.getElementById('codigo-pc').focus();
        },

        guardarEquipo() {
            const codigo = this.formularioEquipo.codigo.trim().toUpperCase();
            const existente = this.equipos.find(equipo =>
                equipo.codigo.toLowerCase() === codigo.toLowerCase() && equipo.id !== this.equipoEnEdicion
            );

            if (existente) {
                this.mensaje = 'Ya existe un equipo con ese código.';
                return;
            }

            const datos = {
                codigo,
                precio: Number(this.formularioEquipo.precio),
                estado: this.formularioEquipo.estado
            };

            if (this.equipoEnEdicion !== null) {
                Object.assign(this.equipos.find(equipo => equipo.id === this.equipoEnEdicion), datos);
                this.mensaje = 'Equipo actualizado.';
            } else {
                this.equipos.push({ id: this.siguienteIdEquipo++, ...datos });
                this.mensaje = 'Equipo agregado.';
            }

            this.cancelarEquipo();
        },

        eliminarEquipo(equipo) {
            if (!window.confirm(`¿Eliminar el equipo ${equipo.codigo}?`)) {
                return;
            }

            this.equipos = this.equipos.filter(item => item.id !== equipo.id);
            if (this.equipoEnEdicion === equipo.id) {
                this.cancelarEquipo();
            }
            this.mensaje = `Equipo ${equipo.codigo} eliminado.`;
        },

        editarEncargado(encargado) {
            this.formularioEncargado = {
                nombre: encargado.nombre,
                correo: encargado.correo,
                password: ''
            };
            this.encargadoEnEdicion = encargado.id;
            this.mensaje = '';
            document.getElementById('nombre-user').focus();
        },

        cancelarEncargado() {
            this.formularioEncargado = { nombre: '', correo: '', password: '' };
            this.encargadoEnEdicion = null;
        },

        guardarEncargado() {
            const nombre = this.formularioEncargado.nombre.trim();
            const correo = this.formularioEncargado.correo.trim();
            const existente = this.encargados.find(encargado =>
                encargado.correo.toLowerCase() === correo.toLowerCase() &&
                encargado.id !== this.encargadoEnEdicion
            );

            if (existente) {
                this.mensaje = 'Ya existe una cuenta con ese correo.';
                return;
            }

            if (this.encargadoEnEdicion !== null) {
                const encargado = this.encargados.find(item => item.id === this.encargadoEnEdicion);
                Object.assign(encargado, { nombre, correo });
                this.mensaje = 'Cuenta de encargado actualizada.';
            } else {
                this.encargados.push({
                    id: this.siguienteIdEncargado++,
                    nombre,
                    correo,
                    activo: true
                });
                this.mensaje = 'Cuenta de encargado agregada.';
            }

            this.cancelarEncargado();
        },

        eliminarEncargado(encargado) {
            if (!window.confirm(`¿Eliminar la cuenta de ${encargado.nombre}?`)) {
                return;
            }

            this.encargados = this.encargados.filter(item => item.id !== encargado.id);
            if (this.encargadoEnEdicion === encargado.id) {
                this.cancelarEncargado();
            }
            this.mensaje = `Cuenta de ${encargado.nombre} eliminada.`;
        },

        editarCliente(cliente) {
            this.formularioCliente = { nombre: cliente.nombre, correo: cliente.correo };
            this.clienteEnEdicion = cliente.id;
            this.mensaje = '';
            document.getElementById('nombre-admin-cliente').focus();
        },

        cancelarCliente() {
            this.formularioCliente = { nombre: '', correo: '' };
            this.clienteEnEdicion = null;
        },

        guardarCliente() {
            const nombre = this.formularioCliente.nombre.trim();
            const correo = this.formularioCliente.correo.trim();
            const existente = this.clientes.find(cliente =>
                cliente.correo.toLowerCase() === correo.toLowerCase() &&
                cliente.id !== this.clienteEnEdicion
            );

            if (existente) {
                this.mensaje = 'Ya existe un cliente con ese correo.';
                return;
            }

            if (this.clienteEnEdicion !== null) {
                const cliente = this.clientes.find(item => item.id === this.clienteEnEdicion);
                Object.assign(cliente, { nombre, correo });
                this.mensaje = 'Cliente actualizado.';
            } else {
                this.clientes.push({ id: this.siguienteIdCliente++, nombre, correo });
                this.mensaje = 'Cliente agregado.';
            }

            this.cancelarCliente();
        },

        eliminarCliente(cliente) {
            if (!window.confirm(`¿Eliminar al cliente ${cliente.nombre}?`)) {
                return;
            }

            this.clientes = this.clientes.filter(item => item.id !== cliente.id);
            if (this.clienteEnEdicion === cliente.id) {
                this.cancelarCliente();
            }
            this.mensaje = `Cliente ${cliente.nombre} eliminado.`;
        },

        formatoPrecio(precio) {
            return new Intl.NumberFormat('es-CL').format(precio);
        }
    }));
});
