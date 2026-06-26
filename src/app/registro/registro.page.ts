import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';

// Importaciones esenciales de Firebase Modular
import { Auth, createUserWithEmailAndPassword } from '@angular/fire/auth';
import { Firestore, doc, setDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class RegistroPage implements OnInit {

  // Objeto estructurado para el formulario
  nuevoUsuario = {
    nombres: '',
    apellidos: '',
    dni: '',
    fechaNacimiento: '',
    direccion: '',
    departamento: '',
    provincia: '',
    distrito: '',
    celular: '',
    correo: '',
    contrasena: ''
  };

  // Variable para mostrar mensajes de error en la pantalla
  errorMessage: string = '';

  // --- DATOS PARA LOS COMBOS DEPENDIENTES ---
  departamentos: string[] = ['Lima', 'Arequipa', 'Cusco', 'Piura', 'La Libertad']; // Agrega los que necesites
  provincias: string[] = [];
  distritos: string[] = [];

  constructor(
    private auth: Auth,
    private firestore: Firestore,
    private router: Router
  ) { }

  ngOnInit() { }

  // --- LÓGICA DE LOS COMBOS EN CASCADA ---
  onDepartamentoSeleccionado() {
    // Limpiamos los combos inferiores al cambiar el superior
    this.nuevoUsuario.provincia = '';
    this.nuevoUsuario.distrito = '';
    this.distritos = [];

    // Simulamos la carga de provincias según el departamento
    if (this.nuevoUsuario.departamento === 'Lima') {
      this.provincias = ['Lima', 'Callao', 'Huarochirí', 'Cañete'];
    } else {
      this.provincias = ['Provincia 1', 'Provincia 2', 'Provincia 3']; // Cambiar por datos reales
    }
  }

  onProvinciaSeleccionada() {
    // Limpiamos el combo inferior
    this.nuevoUsuario.distrito = '';

    // Simulamos la carga de distritos según la provincia
    if (this.nuevoUsuario.provincia === 'Lima') {
      this.distritos = ['Comas', 'Los Olivos', 'San Martín de Porres', 'Independencia', 'Miraflores'];
    } else {
      this.distritos = ['Distrito A', 'Distrito B', 'Distrito C']; // Cambiar por datos reales
    }
  }

  // --- NAVEGACIÓN ---
  irALogin() {
    this.router.navigate(['/login']);
  }

  // --- LÓGICA DE REGISTRO ---
  async registrarUsuario() {
    this.errorMessage = ''; // Limpiamos errores previos

    //Imprimimos en consola para ver qué campo está vacío
    console.log("Datos capturados del formulario:", this.nuevoUsuario);

    // Validamos que ningún campo esté vacío
    if (
      !this.nuevoUsuario.nombres ||
      !this.nuevoUsuario.apellidos ||
      !this.nuevoUsuario.dni ||
      !this.nuevoUsuario.celular ||
      !this.nuevoUsuario.direccion ||
      !this.nuevoUsuario.departamento ||
      !this.nuevoUsuario.provincia ||
      !this.nuevoUsuario.distrito ||
      !this.nuevoUsuario.correo ||
      !this.nuevoUsuario.contrasena
    ) {
      this.errorMessage = 'Por favor, completa todos los campos del formulario.';
      return;
    }

    try {
      // PASO 1: Crear la cuenta en Firebase Authentication
      const credencial = await createUserWithEmailAndPassword(
        this.auth,
        this.nuevoUsuario.correo,
        this.nuevoUsuario.contrasena
      );

      // Extraemos el UID único generado
      const uid = credencial.user.uid;

      // PASO 2: Guardar los datos en Firestore utilizando el mismo UID
      const usuarioDocRef = doc(this.firestore, `usuarios/${uid}`);
      
      await setDoc(usuarioDocRef, {
        nombres: this.nuevoUsuario.nombres,
        apellidos: this.nuevoUsuario.apellidos,
        dni: this.nuevoUsuario.dni,
        fechaNacimiento: this.nuevoUsuario.fechaNacimiento,
        celular: this.nuevoUsuario.celular,
        direccion: this.nuevoUsuario.direccion,
        departamento: this.nuevoUsuario.departamento,
        provincia: this.nuevoUsuario.provincia,
        distrito: this.nuevoUsuario.distrito,
        correo: this.nuevoUsuario.correo,
        fechaRegistro: new Date().toLocaleDateString()
      });

      alert('¡Tu cuenta ha sido creada exitosamente!');
      
      // Limpiamos el formulario
      this.nuevoUsuario = {
        nombres: '', apellidos: '', dni: '', fechaNacimiento: '', direccion: '', 
        departamento: '', provincia: '', distrito: '', celular: '', correo: '', contrasena: ''
      };

      // Redireccionamos a la vista del cliente
      this.router.navigate(['/cliente']);

    } catch (error: any) {
      console.error('Error durante el proceso de registro:', error);
      
      // Manejo de errores visuales para el usuario
      if (error.code === 'auth/email-already-in-use') {
        this.errorMessage = 'Este correo electrónico ya se encuentra registrado.';
      } else if (error.code === 'auth/weak-password') {
        this.errorMessage = 'La contraseña es muy débil. Debe tener al menos 6 caracteres.';
      } else if (error.code === 'auth/invalid-email') {
        this.errorMessage = 'El formato del correo electrónico no es válido.';
      } else {
        this.errorMessage = 'Ocurrió un inconveniente al crear la cuenta. Inténtalo de nuevo.';
      }
    }
  }
}