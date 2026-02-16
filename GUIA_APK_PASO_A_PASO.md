# Guía Paso a Paso: Crear APK con PWABuilder

## 📋 Checklist de Preparación

- [x] Aplicación web funcional
- [x] Archivo manifest.json
- [ ] Iconos 192x192 y 512x512
- [ ] Subir a servidor web
- [ ] Generar APK con PWABuilder

---

## Paso 1: Preparar los Iconos ✅

He generado el icono de la aplicación. Ahora necesitas:

1. **Descargar el icono** que acabo de generar (está en los artifacts)
2. **Guardarlo en la carpeta del proyecto** con estos nombres:
   - `icon-512.png` (el original)
   - `icon-192.png` (redimensionado a 192x192)

### Cómo redimensionar el icono

**Opción A: Online (más fácil)**

1. Ve a <https://www.iloveimg.com/resize-image>
2. Sube el icono de 512x512
3. Cambia el tamaño a 192x192 píxeles
4. Descarga como `icon-192.png`

**Opción B: Con Paint (Windows)**

1. Abre el icono con Paint
2. Clic en "Cambiar tamaño"
3. Selecciona "Píxeles" y escribe 192 en ancho y alto
4. Guarda como `icon-192.png`

---

## Paso 2: Subir a GitHub Pages (GRATIS) 🌐

### 2.1 Crear Repositorio en GitHub

1. Ve a <https://github.com/>
2. Inicia sesión (o crea cuenta si no tienes)
3. Clic en el botón **"New"** (verde) para crear repositorio
4. Nombre del repositorio: `sara-diabetes-app`
5. Marca como **"Public"**
6. Clic en **"Create repository"**

### 2.2 Subir Archivos

**Opción A: Interfaz Web (más fácil)**

1. En la página del repositorio, clic en **"uploading an existing file"**
2. Arrastra estos archivos desde tu carpeta:
   - `index.html`
   - `styles.css`
   - `app.js`
   - `manifest.json`
   - `icon-192.png`
   - `icon-512.png`
   - `GUIA USO GLUCAGON INYECTADO.pdf`
   - `GUIA USO GLUCAGON NASAL.pdf`
3. Escribe un mensaje: "Initial commit - Sara Diabetes App v2.4"
4. Clic en **"Commit changes"**

**Opción B: Git (si lo tienes instalado)**

```powershell
cd C:\Users\Kini\.gemini\antigravity\scratch\sara-diabetes-app

git init
git add index.html styles.css app.js manifest.json icon-192.png icon-512.png *.pdf
git commit -m "Initial commit - Sara Diabetes App v2.4"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/sara-diabetes-app.git
git push -u origin main
```

### 2.3 Activar GitHub Pages

1. En tu repositorio, ve a **"Settings"** (arriba a la derecha)
2. En el menú lateral, clic en **"Pages"**
3. En "Source", selecciona **"main"** branch
4. Clic en **"Save"**
5. Espera 1-2 minutos
6. Tu URL será: `https://TU-USUARIO.github.io/sara-diabetes-app/`

---

## Paso 3: Generar APK con PWABuilder 📱

### 3.1 Ir a PWABuilder

1. Abre tu navegador
2. Ve a: **<https://www.pwabuilder.com/>**

### 3.2 Analizar tu PWA

1. En el campo "Enter the URL to your PWA", pega tu URL de GitHub Pages:

   ```
   https://TU-USUARIO.github.io/sara-diabetes-app/
   ```

2. Clic en **"Start"**
3. PWABuilder analizará tu aplicación (tarda ~30 segundos)

### 3.3 Revisar Manifest

1. Verás un resumen de tu aplicación
2. Revisa que aparezca:
   - ✅ Nombre: "Sara Diabetes App"
   - ✅ Iconos detectados
   - ✅ Service Worker (opcional)

### 3.4 Generar Package Android

1. Clic en la pestaña **"Package"** (arriba)
2. Busca la tarjeta de **"Android"**
3. Clic en **"Store Package"**

### 3.5 Configurar Opciones

Completa el formulario:

- **Package ID**: `com.saradiabetes.app`
- **App name**: `Sara Diabetes`
- **Launcher name**: `Sara Diabetes`
- **Version**: `2.4.0`
- **Version code**: `24`
- **Host**: Tu URL de GitHub Pages
- **Start URL**: `/index.html`
- **Display mode**: `standalone`
- **Theme color**: `#00f5ff`
- **Background color**: `#1a0b2e`
- **Icon URL**: Deja que PWABuilder lo detecte automáticamente
- **Splash screen**: Opcional
- **Signing key**: Selecciona **"Use mine"** y sube una key o **"Generate new"**

### 3.6 Generar y Descargar

1. Clic en **"Generate"**
2. Espera ~1 minuto mientras se genera el APK
3. Clic en **"Download"**
4. Se descargará un archivo `.zip`

### 3.7 Extraer APK

1. Abre el archivo ZIP descargado
2. Dentro encontrarás:
   - `app-release-signed.apk` ← **Este es tu APK**
   - Archivos de configuración

---

## Paso 4: Instalar en Android 📲

### 4.1 Transferir APK al Móvil

**Opción A: Cable USB**

1. Conecta tu móvil al PC
2. Copia `app-release-signed.apk` a la carpeta de Descargas del móvil

**Opción B: Email/Drive**

1. Envíate el APK por email
2. O súbelo a Google Drive y descárgalo desde el móvil

### 4.2 Habilitar Instalación de Fuentes Desconocidas

1. En tu móvil Android, ve a **Configuración**
2. **Seguridad** → **Fuentes desconocidas**
3. Activa la opción (o permite para la app específica)

### 4.3 Instalar

1. Abre el archivo `app-release-signed.apk` desde el móvil
2. Toca **"Instalar"**
3. Espera a que termine la instalación
4. Toca **"Abrir"**

¡Listo! La aplicación está instalada y funcionando.

---

## 🎉 Resumen

**Lo que necesitas hacer**:

1. ✅ Descargar el icono generado
2. ✅ Redimensionar a 192x192
3. ✅ Crear repositorio en GitHub
4. ✅ Subir archivos (incluyendo iconos)
5. ✅ Activar GitHub Pages
6. ✅ Ir a PWABuilder.com
7. ✅ Pegar tu URL de GitHub Pages
8. ✅ Generar APK
9. ✅ Descargar e instalar en móvil

**Tiempo estimado**: 15-20 minutos

**Tu URL será**: `https://TU-USUARIO.github.io/sara-diabetes-app/`

---

## ⚠️ Notas Importantes

- **Primera vez**: GitHub Pages puede tardar 1-2 minutos en activarse
- **Actualizaciones**: Cuando hagas cambios, solo sube los archivos nuevos a GitHub
- **Voz a texto**: Requiere conexión a internet y permisos de micrófono
- **Imágenes**: Se guardan localmente en el dispositivo

¿Necesitas ayuda con algún paso específico?
