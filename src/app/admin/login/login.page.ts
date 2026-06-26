import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router, RouterModule } from '@angular/router';

// 1. IMPORTACIONES CORRECTAS DE @angular/fire
import { Auth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-admin-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, RouterModule]
})
export class LoginPage implements OnInit {

  correo: string = '';
  contrasena: string = '';
  errorCorreo: string = '';
  errorContrasena: string = '';
  errorMessage: string = '';

  // 2. INYECTAMOS AUTH Y FIRESTORE EN EL CONSTRUCTOR
  constructor(
    private router: Router,
    private auth: Auth,
    private firestore: Firestore
  ) { }

  ngOnInit() {
    // LLAMAMOS A LA FUNCIÓN AQUÍ TEMPORALMENTE
    this.crearAdminPorDefecto(); 
  }

  // --- FUNCIÓN TEMPORAL PARA CREAR EL ADMIN ---
  async crearAdminPorDefecto() {
    const correoAdmin = 'admin@tiendahuayqui.com';
    const contrasenaAdmin = '123456789';

    try {
      // 3. USAMOS this.auth EN LUGAR DE getAuth()
      const userCredential = await createUserWithEmailAndPassword(this.auth, correoAdmin, contrasenaAdmin);
      const uid = userCredential.user.uid;

      // 4. USAMOS this.firestore EN LUGAR DE getFirestore()
      await setDoc(doc(this.firestore, 'usuarios', uid), {
        correo: correoAdmin,
        role: 'ADMIN',
        nombre: 'Super Admin'
      });

      console.log('✅ Administrador por defecto creado con éxito en Auth y Firestore.');
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        console.log('ℹ️ Todo listo: El administrador por defecto ya existe en la base de datos.');
      } else {
        console.error('❌ Error al crear el administrador:', error);
      }
    }
  }
  // --------------------------------------------

  validarCorreo() {
    if (this.correo && !this.correo.includes('@')) {
      this.errorCorreo = 'Debe ser un correo válido';
    } else {
      this.errorCorreo = '';
    }
  }

  validarContrasena() {
    if (this.contrasena && this.contrasena.length < 6) {
      this.errorContrasena = 'Mínimo 6 caracteres';
    } else {
      this.errorContrasena = '';
    }
  }

  async onSubmit() {
    this.errorMessage = '';

    try {
      // Usamos this.auth
      const userCredential = await signInWithEmailAndPassword(this.auth, this.correo, this.contrasena);
      const uid = userCredential.user.uid;

      // Usamos this.firestore
      const userDocRef = doc(this.firestore, 'usuarios', uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const datosUsuario = userDoc.data();

        if (datosUsuario['role'] === 'ADMIN') {
          console.log('Acceso autorizado como Administrador');
          this.router.navigate(['/seguimiento-admin']);
        } else {
          this.errorMessage = 'Acceso denegado. No tienes permisos de administrador.';
        }
      } else {
        this.errorMessage = 'El perfil de usuario no está registrado en el sistema.';
      }

    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        this.errorMessage = 'Correo o contraseña incorrectos.';
      } else {
        this.errorMessage = 'Ocurrió un error al intentar ingresar. Inténtalo de nuevo.';
      }
    }
  }

  irARecuperoPassword() {
    this.router.navigate(['/recuperar-password']);
  }

}