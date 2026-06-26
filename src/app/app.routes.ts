import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage)
  },

 

 {
    path: 'admin/login',
    loadComponent: () => import('./admin/login/login.page').then(m => m.LoginPage)
  },

  {
    path: 'registro',
    loadComponent: () => import('./registro/registro.page').then( m => m.RegistroPage)
  },

  {
    path: 'cliente',
    // Cambiamos .page por .component y ClientePage por ClienteComponent
    loadComponent: () => import('./cliente/cliente.component').then(m => m.ClienteComponent)
  },

  // ... tus otras rutas (tab1, tab2, seguimiento-admin, etc.)
  {
    path: 'recuperar-password',
    loadComponent: () => import('./recuperar-password/recuperar-password.page').then(m => m.RecuperarPasswordPage)
  },
  

  // Agrega este bloque de código al final de la lista de rutas:
  {
    path: 'seguimiento-admin',
    loadComponent: () => import('./seguimiento-admin/seguimiento-admin.component').then(m => m.SeguimientoAdminComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./admin/login/login.page').then( m => m.LoginPage)
  },






];