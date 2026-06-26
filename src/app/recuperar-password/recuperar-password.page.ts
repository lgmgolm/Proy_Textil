import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

// Importamos la función mágica de Firebase para recuperar contraseñas
import { Auth, sendPasswordResetEmail } from '@angular/fire/auth';

@Component({
  selector: 'app-recuperar-password',
  templateUrl: './recuperar-password.page.html',
  styleUrls: ['./recuperar-password.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class RecuperarPasswordPage {
  
  correo: string = '';

  constructor(private router: Router, private auth: Auth) {}

  async enviarEnlaceRecuperacion() {
    if (this.correo.trim() === '') {
      alert('Por favor, ingresa tu correo electrónico.');
      return;
    }

    try {
      // Firebase se encarga de todo con esta sola línea:
      await sendPasswordResetEmail(this.auth, this.correo);
      
      alert('¡Listo! Revisa tu bandeja de entrada o la carpeta de SPAM. Te hemos enviado un enlace para que cambies tu contraseña.');
      
      // Lo regresamos al login para que entre con su nueva clave
      this.router.navigate(['/login']);

    } catch (error: any) {
      console.error('Error al enviar correo de recuperación:', error);
      
      // Manejo de errores comunes
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-email') {
        alert('No encontramos ninguna cuenta registrada con ese correo.');
      } else {
        alert('Ocurrió un error al intentar enviar el correo. Inténtalo más tarde.');
      }
    }
  }

  volverAlLogin() {
    this.router.navigate(['/login']);
  }
}