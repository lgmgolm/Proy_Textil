import { enableProdMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { environment } from './environments/environment';

// 1. IMPORTACIONES DE FIREBASE (@angular/fire)
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideAuth, getAuth } from '@angular/fire/auth';

if (environment.production) {
  enableProdMode();
}

// 2. TU CONFIGURACIÓN DE FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyABNIFYaDf3X5J5TNAXV0L2uR4mUkheAnI",
  authDomain: "huayqui.firebaseapp.com",
  projectId: "huayqui",
  storageBucket: "huayqui.firebasestorage.app",
  messagingSenderId: "238500809581",
  appId: "1:238500809581:web:3acc67442b5b2276ad2864",
  measurementId: "G-7QCJ5Z700R"
};

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    // Configuramos las rutas con precarga para mayor velocidad
    provideRouter(routes, withPreloading(PreloadAllModules)), 
    
    // 3. INICIALIZAMOS FIREBASE AQUÍ
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideFirestore(() => getFirestore()),
    provideAuth(() => getAuth())
  ],
});