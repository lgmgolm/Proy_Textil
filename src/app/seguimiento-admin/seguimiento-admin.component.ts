import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Firestore, collection, addDoc, collectionData, doc, updateDoc, getDocs} from '@angular/fire/firestore';

// 1. Importación correcta de íconos
import { addIcons } from 'ionicons';
import * as icons from 'ionicons/icons'; 

@Component({
  selector: 'app-seguimiento-admin',
  templateUrl: './seguimiento-admin.component.html',
  styleUrls: ['./seguimiento-admin.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class SeguimientoAdminComponent implements OnInit {
  seccionActual: string = 'stock';

  // --- VARIABLES DE ANALÍTICA ---
  filtroMes: number = new Date().getMonth() + 1;
  filtroAnio: number = new Date().getFullYear();
  totalGanancia: number = 0;
  totalVentas: number = 0;
  analiticaProductos: any[] = [];
  analiticaCategorias: any[] = [];
  analiticaUsuarios: any[] = [];
  analiticaGeo: any[] = [];
  analiticaMensual: any[] = []; // NUEVO: Gráfico vertical por meses

  categoriasLista = ['Polos', 'Pantalones', 'Casacas', 'Poleras', 'Accesorios'];
  tallasLista = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36'];

  stock: any[] = []; 
  alarmas: any[] = []; 
  ventas: any[] = []; 
  gastos: any[] = [];

  terminoBusqueda: string = '';
  ventasFiltradas: any[] = [];
  terminoBusquedaStock: string = '';
  stockFiltrado: any[] = [];

  mostrarFormulario: boolean = false;
  modalDetalleAbierto: boolean = false;
  ventaSeleccionada: any = null;

  nuevoProducto = {
    codigoProducto: '',
    producto: '',
    categoria: '',
    cantidad: 0,
    talla: '',
    color: '',
    precio: 0,
    imagen: '' 
  };


  // NUEVAS VARIABLES PARA CLIENTES
  listaUsuarios: any[] = [];
  clientesFiltrados: any[] = [];
  terminoBusquedaClientes: string = '';

  constructor(
    private firestore: Firestore,
    private cdr: ChangeDetectorRef 
  ) {
    addIcons(icons);

    // 1. ESCUCHA EN TIEMPO REAL: Colección 'productos'
    const productosRef = collection(this.firestore, 'productos');
    collectionData(productosRef, { idField: 'id' }).subscribe((datos: any[]) => {
      this.stock = datos;
      this.filtrarStock(); 
      this.alarmas = datos.filter(item => item.cantidad <= 10);
      this.cdr.detectChanges(); 
    });

    // 2. ESCUCHA EN TIEMPO REAL: Colección 'ventas'
    const ventasRef = collection(this.firestore, 'ventas');
    collectionData(ventasRef, { idField: 'id' }).subscribe((datosVentas: any[]) => {
      this.ventas = datosVentas.sort((a, b) => b.timestamp - a.timestamp);
      this.filtrarVentas(); 
      this.procesarAnalitica(); // Nueva integración
      this.cdr.detectChanges();
    });

    this.cargarUsuariosConEstado();

  }

  ngOnInit() {}

  // --- LÓGICA DE ANALÍTICA ---
  procesarAnalitica() {
    // 1. Filtrado para las estadísticas de mes actual
    const ventasFiltradas = this.ventas.filter(v => {
      if (!v.fecha) return false;
      const [dia, mes, anio] = v.fecha.split('/').map(Number);
      return mes === Number(this.filtroMes) && anio === Number(this.filtroAnio);
    });

    this.totalVentas = ventasFiltradas.length;
    this.totalGanancia = ventasFiltradas.reduce((acc, v) => acc + (parseFloat(v.total) || 0), 0);

    // 2. Gráfico Mensual Apilado (Evolución todo el año por categoría)
    const mesesNombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    
    this.analiticaMensual = mesesNombres.map((m, index) => {
      const mesIndex = index + 1;
      const ventasDelMes = this.ventas.filter(v => {
        const [d, m, a] = v.fecha.split('/').map(Number);
        return m === mesIndex && a === Number(this.filtroAnio);
      });

      let totalMes = 0;
      const catMap: any = {};
      
      ventasDelMes.forEach(v => {
        v.articulos?.forEach((a: any) => {
          const subtotal = (a.cantidadSeleccionada || 1) * a.precio;
          if (!catMap[a.categoria]) catMap[a.categoria] = 0;
          catMap[a.categoria] += subtotal;
          totalMes += subtotal;
        });
      });

      return { 
        nombre: m, 
        total: totalMes, 
        desglose: Object.keys(catMap).map(cat => ({
          nombre: cat, 
          porcentaje: totalMes > 0 ? (catMap[cat] / totalMes) * 100 : 0,
          color: this.getColorCategoria(cat)
        }))
      };
    });

    // 3. Desglose detallado (para los acordeones)
    const prodMap: any = {}, catMap: any = {}, userMap: any = {}, geoMap: any = {};
    ventasFiltradas.forEach(v => {
      v.articulos?.forEach((a: any) => {
        if (!prodMap[a.producto]) prodMap[a.producto] = { nombre: a.producto, gana: 0 };
        prodMap[a.producto].gana += ((a.cantidadSeleccionada || 1) * a.precio);
        if (!catMap[a.categoria]) catMap[a.categoria] = { cat: a.categoria || 'Sin cat', gana: 0 };
        catMap[a.categoria].gana += ((a.cantidadSeleccionada || 1) * a.precio);
      });
      const u = v.cliente?.nombres || 'Anónimo';
      if (!userMap[u]) userMap[u] = { nom: u, gana: 0 };
      userMap[u].gana += v.total;
      const geo = `${v.cliente?.departamento || 'N/A'} / ${v.cliente?.distrito || 'N/A'}`;
      if (!geoMap[geo]) geoMap[geo] = { loc: geo, gana: 0 };
      geoMap[geo].gana += v.total;
    });

    this.analiticaProductos = Object.values(prodMap);
    this.analiticaCategorias = Object.values(catMap);
    this.analiticaUsuarios = Object.values(userMap);
    this.analiticaGeo = Object.values(geoMap);
    this.cdr.detectChanges();
  }

  // Helper para colores
  getColorCategoria(cat: string): string {
    const colores: any = { 'Polos': '#f39c12', 'Pantalones': '#3498db', 'Casacas': '#e74c3c', 'Poleras': '#2ecc71', 'Accesorios': '#9b59b6' };
    return colores[cat] || '#95a5a6';
  }

  // --- FUNCIONES EXISTENTES ---
  filtrarStock() {
    const termino = this.terminoBusquedaStock.toLowerCase().trim();
    this.stockFiltrado = termino === '' ? [...this.stock] : this.stock.filter(item => 
      (item.producto || '').toLowerCase().includes(termino) || 
      (item.categoria || '').toLowerCase().includes(termino) || 
      (item.codigoProducto || '').toLowerCase().includes(termino)
    );
  }

  filtrarVentas() {
    const termino = this.terminoBusqueda.toLowerCase().trim();
    this.ventasFiltradas = termino === '' ? [...this.ventas] : 
      this.ventas.filter(v => `${v.cliente?.nombres} ${v.cliente?.dni} ${v.cliente?.correo}`.toLowerCase().includes(termino));
  }

  toggleFormulario() { this.mostrarFormulario = !this.mostrarFormulario; }

  seleccionarImagen(event: any) {
    const archivo = event.target.files[0];
    if (archivo) {
      const reader = new FileReader();
      reader.onload = () => { this.nuevoProducto.imagen = reader.result as string; };
      reader.readAsDataURL(archivo);
    }
  }

  async guardarProducto() {
    if (!this.nuevoProducto.producto.trim()) return alert('Nombre requerido');
    try {
      await addDoc(collection(this.firestore, 'productos'), this.nuevoProducto);
      this.nuevoProducto = { codigoProducto: '', producto: '', categoria: '', cantidad: 0, talla: '', color: '', precio: 0, imagen: '' };
      this.mostrarFormulario = false;
    } catch (error) { console.error(error); }
  }

  async actualizarDetallesProducto(item: any) {
    try {
      await updateDoc(doc(this.firestore, `productos/${item.id}`), {
        codigoProducto: item.codigoProducto,
        producto: item.producto,
        categoria: item.categoria,
        precio: item.precio,
        talla: item.talla,
        color: item.color
      });
      alert('¡Actualizado!');
    } catch (e) { console.error(e); }
  }

  async aumentarStock(item: any) {
    item.cantidad++;
    await updateDoc(doc(this.firestore, `productos/${item.id}`), { cantidad: item.cantidad });
  }

  async disminuirStock(item: any) {
    if (item.cantidad > 0) {
      item.cantidad--;
      await updateDoc(doc(this.firestore, `productos/${item.id}`), { cantidad: item.cantidad });
    }
  }

  async aprobarVenta(venta: any) {
    await updateDoc(doc(this.firestore, `ventas/${venta.id}`), { estado: 'Aprobado' });
  }

  async rechazarVenta(venta: any) {
    await updateDoc(doc(this.firestore, `ventas/${venta.id}`), { estado: 'Rechazado' });
  }

  abrirDetalleVenta(venta: any) {
    this.ventaSeleccionada = venta;
    this.modalDetalleAbierto = true;
  }

  cerrarDetalleVenta() {
    this.modalDetalleAbierto = false;
    setTimeout(() => { this.ventaSeleccionada = null; }, 300);
  }


  // --- LÓGICA DE CLIENTES ---
  async cargarUsuariosConEstado() {
  const snapshotUsuarios = await getDocs(collection(this.firestore, 'usuarios'));
  const snapshotVentas = await getDocs(collection(this.firestore, 'ventas'));
  
  const todosUsuarios = snapshotUsuarios.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const todasVentas = snapshotVentas.docs.map(doc => doc.data());

  this.listaUsuarios = todosUsuarios
    .filter((user: any) => user.correo !== 'admin@tiendahuayqui.com') 
    .map(user => {
      const emailUsuario = (user as any).correo?.toLowerCase().trim();
      
      // AQUÍ ESTÁ LA CORRECCIÓN: Apuntamos a v.cliente.correo
      const compras = todasVentas.filter((v: any) => {
        const emailVenta = v.cliente?.correo?.toLowerCase().trim();
        return emailVenta === emailUsuario;
      });
      
      return {
        ...user,
        comprasRealizadas: compras.length,
        bloqueado: (user as any).bloqueado || false
      };
    });

  this.filtrarClientes();
  this.cdr.detectChanges();
}




  filtrarClientes() {
    const termino = this.terminoBusquedaClientes.toLowerCase().trim();
    this.clientesFiltrados = termino === '' ? [...this.listaUsuarios] : 
      this.listaUsuarios.filter(u => 
        `${u.nombres} ${u.apellidos} ${u.correo}`.toLowerCase().includes(termino)
      );
  }
}