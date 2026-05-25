import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class LoginPage {
  usuario: string = '';
  contrasena: string = '';
  modo: string = 'usuario';
  
  // Variables para errores
  errorUsuario: string = '';
  errorContrasena: string = '';
  errorMessage: string = '';

  constructor(private router: Router) { }

  // Validar usuario en tiempo real
  validarUsuario() {
    if (!this.usuario) {
      this.errorUsuario = '';
      return;
    }
    
    if (this.usuario.length < 3) {
      this.errorUsuario = 'El usuario debe tener al menos 3 caracteres';
    } else {
      this.errorUsuario = '';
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
    this.errorUsuario = '';
    this.errorContrasena = '';
    this.usuario = '';
    this.contrasena = '';
  }

  onSubmit() {
    // Limpiar errores previos
    this.errorMessage = '';
    
    // Validaciones antes de enviar
    if (!this.usuario) {
      this.errorMessage = 'Por favor, ingrese su usuario';
      return;
    }
    
    if (this.usuario.length < 3) {
      this.errorMessage = 'El usuario debe tener al menos 3 caracteres';
      return;
    }
    
    if (!this.contrasena) {
      this.errorMessage = 'Por favor, ingrese su contraseña';
      return;
    }
    
    if (this.contrasena.length < 6) {
      this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    // Lógica de autenticación según el modo
    if (this.modo === 'usuario') {
      if (this.usuario === 'juan' && this.contrasena === '123456') {
        console.log('Login de USUARIO exitoso');
        this.router.navigate(['/tabs/home']);
      } else {
        this.errorMessage = 'Usuario o contraseña incorrectos';
      }
    } else {
      if (this.usuario === 'admin' && this.contrasena === 'admin123') {
        console.log('Login de ADMINISTRADOR exitoso');
        this.router.navigate(['/tabs/home']);
      } else {
        this.errorMessage = 'Credenciales de administrador incorrectas';
      }
    }
  }
  irARegistro() {
    this.router.navigate(['/registro']);
  }
}