// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

// src/environments/environment.ts

export const environment = {
  production: false,
  // Agrega este bloque con TUS credenciales de Firebase
  firebase: {
    apiKey: "AIzaSyD-xxxxxxxxxxxxxxxxxxxxx",
    authDomain: "tienda-huayqui.firebaseapp.com",
    projectId: "tienda-huayqui",
    storageBucket: "tienda-huayqui.appspot.com",
    messagingSenderId: "1234567890",
    appId: "1:1234567890:web:abcdef123456"
  }
};
/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.

