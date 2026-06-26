import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

// Importamos las funciones de autenticación de Firebase
import { Auth, signInWithEmailAndPassword } from '@angular/fire/auth';

interface BloqueoInfo {
  intentos: number;
  bloqueadoHasta: Date | null;
}


@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class LoginPage {
  // Cambiamos 'usuario' por 'correo' ya que Firebase exige un email
  correo: string = ''; 
  contrasena: string = '';
  modo: string = 'usuario';
  
  // Variables para errores
  errorCorreo: string = ''; 
  errorContrasena: string = '';
  errorMessage: string = '';

  // Diccionario para rastrear intentos por correo
  private controlIntentos = new Map<string, BloqueoInfo>();
  readonly MAX_INTENTOS = 3;
  readonly TIEMPO_BLOQUEO_MS = 1 * 60 * 1000; // 1 minuto

  // Inyectamos el servicio de Auth en el constructor
  constructor(private router: Router, private auth: Auth) { }

  isBlocked(email: string): boolean {
    const estado = this.controlIntentos.get(email);
    if (estado?.bloqueadoHasta && new Date() < estado.bloqueadoHasta) {
      return true;
    }
    return false;
  }


  // Validar formato de correo en tiempo real
  validarCorreo() {
    if (!this.correo) {
      this.errorCorreo = '';
      return;
    }
    
    // Validamos que tenga la estructura texto@texto.com
    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailPattern.test(this.correo)) {
      this.errorCorreo = 'Ingrese un correo electrónico válido';
    } else {
      this.errorCorreo = '';
    }
  }

  // Validar contraseña en tiempo real
  validarContrasena() {
    if (!this.contrasena) {
      this.errorContrasena = '';
      return;
    }
    
    if (this.contrasena.length < 6) {
      this.errorContrasena = 'La contraseña debe tener al menos 6 caracteres';
    } else {
      this.errorContrasena = '';
    }
  }

  cambiarModo(event: any) {
    this.modo = event.detail.value;
    this.errorMessage = '';
    this.errorCorreo = '';
    this.errorContrasena = '';
    this.correo = '';
    this.contrasena = '';
  }

  async onSubmit() {


    // 1. Verificación de bloqueo para el correo ingresado
    if (this.isBlocked(this.correo)) {
      this.errorMessage = 'Cuenta bloqueada temporalmente. Intente más tarde.';
      return;
    }



    // Limpiar errores previos
    this.errorMessage = '';
    
    // Validaciones antes de enviar
    if (!this.correo) {
      this.errorMessage = 'Por favor, ingrese su correo';
      return;
    }
    
    if (!this.contrasena) {
      this.errorMessage = 'Por favor, ingrese su contraseña';
      return;
    }

    if (this.errorCorreo || this.errorContrasena) {
      this.errorMessage = 'Por favor, corrija los errores antes de continuar';
      return;
    }

    try {
      // Magia de Firebase: Verificamos credenciales reales
      const userCredential = await signInWithEmailAndPassword(this.auth, this.correo, this.contrasena);
      console.log('Login exitoso:', userCredential.user);

      // Éxito: Limpiamos historial de este correo
      this.controlIntentos.delete(this.correo);
      

      // Redirección inteligente según el rol que haya marcado el usuario
      if (this.modo === 'admin') {
        this.router.navigate(['/seguimiento-admin']);
      } else {
        this.router.navigate(['/cliente']);
      }

    } catch (error: any) {
      console.error('Error al iniciar sesión:', error);



      // 2. Incrementar intentos fallidos para ESTE correo
      let estado = this.controlIntentos.get(this.correo) || { intentos: 0, bloqueadoHasta: null };
      estado.intentos++;


      

      // Convertimos los errores técnicos de Firebase a mensajes amigables
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        this.errorMessage = 'Correo o contraseña incorrectos. Verifique sus datos.';
      } else if (error.code === 'auth/invalid-email') {
        this.errorMessage = 'El formato del correo es inválido.';
      } else {
        this.errorMessage = 'Ocurrió un error al intentar iniciar sesión. Inténtelo más tarde.';
      }
    }
  }

  irARegistro() {
    this.router.navigate(['/registro']);
  }

  irARecuperoPassord() {
    this.router.navigate(['/recuperar-password']);
  }
}