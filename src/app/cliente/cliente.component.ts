import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline, cartOutline, person, receipt, location } from 'ionicons/icons';
import { personCircleOutline, timeOutline, logOutOutline } from 'ionicons/icons';


// Importamos Firestore y Auth para obtener el usuario actual
import { Firestore, collection, collectionData, addDoc, doc, getDoc } from '@angular/fire/firestore';
import { query, where, getDocs } from '@angular/fire/firestore';
import { Auth, authState } from '@angular/fire/auth';
import { signOut } from '@angular/fire/auth'; 
import { Router } from '@angular/router';

@Component({
  selector: 'app-cliente',
  templateUrl: './cliente.component.html',
  
  styleUrls: ['./cliente.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class ClienteComponent implements OnInit {
  
  // --- CONTROL DE VISTAS ---
  vistaActual: 'catalogo' | 'carrito' | 'pago' | 'historial' = 'catalogo';

  // --- VARIABLES DE DATOS ---
  productosTotales: any[] = []; 
  productosFiltrados: any[] = []; 
  carrito: any[] = []; 




  // VARIABLES HISTORIAL
  miHistorial: any[] = []; // NUEVA VARIABLE
  modalDetalleAbierto: boolean = false;
  pedidoSeleccionado: any = null;



  
  // --- ESTRUCTURA COMPLETA DE DATOS DEL CLIENTE ---
  datosUsuario = {
    nombres: '',
    apellidos: '',
    dni: '',
    correo: '',
    fechaNacimiento: '',
    celular: '',
    direccion: '', // Dirección principal del DNI
    
    // Datos específicos para la entrega
    direccionEnvio: '',
    departamento: '',
    provincia: '',
    distrito: ''
  };

  // --- VARIABLES DE PAGO ---
  metodoPago: string = 'yape';
  numeroOperacion: string = '';

  categoriasLista = ['Todas', 'Polos', 'Pantalones', 'Casacas', 'Poleras', 'Accesorios'];
  tallasLista = ['Todas', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36'];
  filtroCategoria: string = 'Todas';
  filtroTalla: string = 'Todas';

  constructor(
    private firestore: Firestore, 
    private auth: Auth, 
    private cdr: ChangeDetectorRef,
    private router: Router // <--- AGREGA ESTO AQUÍ
  ) {
    // Registramos los íconos
    addIcons({ arrowBackOutline, cartOutline, person, receipt, location });
    addIcons({ personCircleOutline, timeOutline, logOutOutline });


    

    // 1. Obtener productos del catálogo
    const productosRef = collection(this.firestore, 'productos');
    collectionData(productosRef, { idField: 'id' }).subscribe((datos: any[]) => {
      this.productosTotales = datos.filter(producto => producto.cantidad > 0);
      this.aplicarFiltros();
    });

    // 2. Escuchar quién inicia sesión para extraer sus datos automáticamente
    authState(this.auth).subscribe(async (user) => {
      if (user) {
        // Asume que los perfiles están guardados en una colección llamada 'usuarios'
        const userDocRef = doc(this.firestore, `usuarios/${user.uid}`);
        const userSnap = await getDoc(userDocRef);
        
        if (userSnap.exists()) {
          const data = userSnap.data();
          this.datosUsuario.nombres = data['nombres'] || data['nombre'] || '';
          this.datosUsuario.apellidos = data['apellidos'] || data['apellido'] || '';
          this.datosUsuario.dni = data['dni'] || data['documento'] || '';
          this.datosUsuario.fechaNacimiento = data['fechaNacimiento'] || data['fecha_nacimiento'] || '';
          this.datosUsuario.celular = data['celular'] || data['telefono'] || '';
          this.datosUsuario.direccion = data['direccion'] || '';
          
          // Capturamos el correo desde la BD o directamente desde la sesión activa de Firebase
          this.datosUsuario.correo = data['correo'] || user.email || '';
          
          // Pre-llenamos el envío con la dirección principal por comodidad (el usuario puede cambiarlo)
          this.datosUsuario.direccionEnvio = data['direccion'] || '';
          
          // Actualizamos la vista
          this.cdr.detectChanges();
        }
      }
    });
  }

  ngOnInit() {}

  // --- LÓGICA DEL CATÁLOGO ---
  aplicarFiltros() {
    this.productosFiltrados = this.productosTotales.filter(producto => {
      const cumpleCategoria = this.filtroCategoria === 'Todas' || producto.categoria === this.filtroCategoria;
      const cumpleTalla = this.filtroTalla === 'Todas' || producto.talla === this.filtroTalla;
      return cumpleCategoria && cumpleTalla;
    });
    this.cdr.detectChanges();
  }

  // --- LÓGICA DEL CARRITO ---
  agregarAlCarrito(producto: any) {
    const itemEnCarrito = this.carrito.find(item => item.id === producto.id);
    if (itemEnCarrito) {
      if (itemEnCarrito.cantidadSeleccionada < producto.cantidad) {
        itemEnCarrito.cantidadSeleccionada++;
      } else {
        alert('¡Lo sentimos! No hay más unidades disponibles de este producto.');
      }
    } else {
      this.carrito.push({ ...producto, cantidadSeleccionada: 1 });
    }
  }

  aumentarEnCarrito(item: any) {
    const productoOriginal = this.productosTotales.find(p => p.id === item.id);
    if (productoOriginal && item.cantidadSeleccionada < productoOriginal.cantidad) {
      item.cantidadSeleccionada++;
    } else {
      alert('Stock máximo alcanzado para este producto.');
    }
  }

  disminuirEnCarrito(item: any) {
    if (item.cantidadSeleccionada > 1) {
      item.cantidadSeleccionada--;
    } else {
      this.eliminarDelCarrito(item);
    }
  }

  eliminarDelCarrito(productoCarrito: any) {
    this.carrito = this.carrito.filter(item => item.id !== productoCarrito.id);
  }

  get totalPagar() {
    return this.carrito.reduce((total, item) => total + (item.precio * item.cantidadSeleccionada), 0);
  }

  get cantidadArticulos() {
    return this.carrito.reduce((total, item) => total + item.cantidadSeleccionada, 0);
  }

  cambiarVista(vista: 'catalogo' | 'carrito' | 'pago' | 'historial') {
      this.vistaActual = vista;
      if (vista === 'historial') {
        this.cargarHistorial(); // Llamamos a cargar los datos
      }
    }

  procederAlPago() {
    if (this.carrito.length === 0) return;
    this.vistaActual = 'pago';
  }

async cargarHistorial() {
  const user = this.auth.currentUser;
  if (user && user.email) {
    const q = query(collection(this.firestore, 'ventas'), where('cliente.correo', '==', user.email));
    const querySnapshot = await getDocs(q);
    
    // IMPORTANTE: Aquí mapeamos los datos. Asegúrate de que 'articulos' exista en tu base de datos
this.miHistorial = querySnapshot.docs.map(doc => {
    const data = doc.data();
    return { id: doc.id, ...data }; // Esto debería funcionar si la estructura es plana
});
    console.log("Historial cargado:", this.miHistorial); // <--- REVISA LA CONSOLA DEL NAVEGADOR (F12)
    this.cdr.detectChanges();
  }
}

async cerrarSesion() {
  try {
    await signOut(this.auth);
    // Redirige al login, ajusta según tu estructura de rutas
    this.router.navigate(['/login']); 
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
  }
}

  





// --- AGREGA LOS MÉTODOS AQUÍ ---
abrirDetallePedido(pedido: any) {
  console.log("Pedido recibido:", pedido);

  if (pedido) {
    this.pedidoSeleccionado = pedido;
    this.modalDetalleAbierto = true;
    
    // ESTA LÍNEA ES LA MAGIA. Obliga a la pantalla a actualizarse inmediatamente
    this.cdr.detectChanges(); 
  } else {
    console.error("El pedido seleccionado está vacío.");
  }
}



  cerrarDetallePedido() {
    this.modalDetalleAbierto = false;
    this.pedidoSeleccionado = null;
  }





  // --- LÓGICA DE COMPRA Y VALIDACIÓN ---
  async finalizarCompra() {
    // 1. Validación de campos obligatorios del usuario y envío
    if (
      !this.datosUsuario.nombres || !this.datosUsuario.apellidos || !this.datosUsuario.dni ||
      !this.datosUsuario.correo || !this.datosUsuario.celular || !this.datosUsuario.direccionEnvio || 
      !this.datosUsuario.departamento || !this.datosUsuario.provincia || !this.datosUsuario.distrito
    ) {
      alert('Por favor, completa todos los campos de datos personales y envío marcados con asterisco (*).');
      return;
    }

    // 2. Validación de la operación bancaria
    if (this.numeroOperacion.trim() === '') {
      alert('Por favor, ingresa el N° de Operación para validar tu compra.');
      return;
    }

    try {
      // 3. Empaquetar todo el registro de la venta
      const nuevaVenta = {
        fecha: new Date().toLocaleDateString(),
        timestamp: new Date().getTime(),
        articulos: this.carrito, 
        total: this.totalPagar,
        metodoPago: this.metodoPago,
        numeroOperacion: this.numeroOperacion,
        estado: 'Pendiente',
        
        // Guardamos todo el objeto de datosUsuario directo en Firebase
        cliente: this.datosUsuario
      };

      const ventasRef = collection(this.firestore, 'ventas');
      await addDoc(ventasRef, nuevaVenta);

      // 4. Armamos el mensaje de WhatsApp detallado
      let mensajeWhatsApp = `¡Hola Huayqui! Acabo de realizar el pago por mi pedido:\n\n`;
      
      mensajeWhatsApp += `👤 *DATOS DEL CLIENTE:*\n`;
      mensajeWhatsApp += `- Nombre: ${this.datosUsuario.nombres} ${this.datosUsuario.apellidos}\n`;
      mensajeWhatsApp += `- DNI: ${this.datosUsuario.dni}\n`;
      mensajeWhatsApp += `- Correo: ${this.datosUsuario.correo}\n`;
      mensajeWhatsApp += `- Celular: ${this.datosUsuario.celular}\n\n`;

      mensajeWhatsApp += `📦 *DATOS DE ENVÍO:*\n`;
      mensajeWhatsApp += `- Destino: ${this.datosUsuario.departamento} / ${this.datosUsuario.provincia} / ${this.datosUsuario.distrito}\n`;
      mensajeWhatsApp += `- Dirección: ${this.datosUsuario.direccionEnvio}\n\n`;
      
      mensajeWhatsApp += `🛒 *MI PEDIDO:*\n`;
      for (const item of this.carrito) {
        mensajeWhatsApp += `- ${item.producto} (Talla: ${item.talla}, Color: ${item.color}) x${item.cantidadSeleccionada} = S/ ${(item.precio * item.cantidadSeleccionada).toFixed(2)}\n`;
      }
      
      mensajeWhatsApp += `\n💰 *Total Pagado:* S/ ${this.totalPagar.toFixed(2)}`;
      mensajeWhatsApp += `\n💳 *Método:* ${this.metodoPago.toUpperCase()}`;
      mensajeWhatsApp += `\n🧾 *N° Operación:* ${this.numeroOperacion}`;
      mensajeWhatsApp += `\n\nQuedo a la espera de la confirmación. ¡Gracias!`;

      // Reemplaza con tu número de teléfono real
      const numeroTelefono = '51999999999'; 
      const urlWhatsApp = `https://wa.me/${numeroTelefono}?text=${encodeURIComponent(mensajeWhatsApp)}`;
      
      // Abrimos WhatsApp y confirmamos en la App
      window.open(urlWhatsApp, '_blank');
      alert('¡Pedido registrado! Tu compra será confirmada en breve.');
      
      // 5. Reiniciamos el estado del carrito tras una compra exitosa
      this.carrito = [];
      this.numeroOperacion = '';
      this.vistaActual = 'catalogo';

    } catch (error) {
      console.error('Error al procesar el pedido:', error);
      alert('Hubo un problema al procesar tu pedido.');
    }
  }
}