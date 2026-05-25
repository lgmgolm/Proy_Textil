import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
//import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { IonContent,IonHeader,IonTitle, IonToolbar ,IonSegment, IonSelect,IonSelectOption,
  IonSegmentButton, IonLabel, IonItem, IonInput, IonText, IonButton } from '@ionic/angular/standalone';


@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  standalone: true,
  // Y decláralos dentro de este arreglo de imports:
  imports: [
    IonContent, 
    IonSegment, 
    IonSelectOption,
    IonSelect,
    IonSegmentButton, 
    IonLabel, 
    IonItem, 
    IonInput, 
    IonHeader, 
    IonTitle,
    IonText, 
    IonToolbar,
    IonButton, 
    CommonModule, 
    FormsModule
  ] 
})
export class RegistroPage implements OnInit {


registro = {
    nombre: '',
    apellido: '',
    dni: '',
    fechaNacimiento: '',
    direccion: '',
    departamento: '',
    provincia: '',
    distrito: '',
    celular: ''
  };

  // 4. Variable para el modo/rol seleccionado
  rol: string = 'usuario'; 
  
  // Variable para el mensaje de error del HTML
  errorMessage: string = '';
  

  // --- NUEVAS VARIABLES PARA LAS LISTAS ---
  departamentos: string[] = [];
  provincias: string[] = [];
  distritos: string[] = [];

  // Base de datos de ejemplo (Aquí agregarás el resto del Perú luego)
  ubicaciones: any = {
    'Lima': {
      'Lima': ['Cercado de Lima', 'Miraflores', 'San Isidro', 'Los Olivos'],
      'Callao': ['Callao', 'Bellavista', 'La Perla', 'La Punta'] 
    },
    'Arequipa': {
      'Arequipa': ['Arequipa', 'Cayma', 'Yanahuara'],
      'Caylloma': ['Chivay', 'Maca', 'Yanque']
    }



    
  };

  constructor(private router: Router) { }


  ngOnInit() {

    // Al iniciar la pantalla, cargamos solo los departamentos
    this.departamentos = Object.keys(this.ubicaciones);
  }

  // --- LÓGICA DE FILTRADO ---

  onDepartamentoSeleccionado() {
    // 1. Limpiamos provincia y distrito porque cambió el departamento
    this.registro.provincia = '';
    this.registro.distrito = '';
    this.distritos = []; 

    // 2. Cargamos las provincias del nuevo departamento
    if (this.registro.departamento) {
      this.provincias = Object.keys(this.ubicaciones[this.registro.departamento]);
    }
  }

onProvinciaSeleccionada() {
    // 1. Limpiamos el distrito porque cambió la provincia
    this.registro.distrito = '';

    // 2. Cargamos los distritos correspondientes
    if (this.registro.departamento && this.registro.provincia) {
      this.distritos = this.ubicaciones[this.registro.departamento][this.registro.provincia];
    }
  }




  irALogin() {
  this.router.navigate(['/login']);
}

// Función que se ejecuta al darle al botón "Registrar Cuenta"
  onRegistroSubmit() {
    console.log('Datos de registro:', this.registro);
    console.log('Rol seleccionado:', this.rol);
    // Aquí irá tu lógica para guardar en la base de datos más adelante
  }
  
  // Función para detectar cuando cambian el segmento (Usuario/Admin)
  cambiarRol(event: any) {
    this.rol = event.detail.value;
  }

}
