# 📦 Ubicación de Instaladores

## 🍎 macOS

### Apple Silicon (M1/M2/M3)
**Ubicación:** `src-tauri/target/release/bundle/dmg/kapok-preview_0.1.0_aarch64.dmg`

**Tamaño:** ~4.6 MB

**Ruta completa:**
```
/Users/maran/Documents/developer/kapok-preview/src-tauri/target/release/bundle/dmg/kapok-preview_0.1.0_aarch64.dmg
```

### Intel
**Ubicación:** `src-tauri/target/release/bundle/dmg/kapok-preview_0.1.0_x64.dmg` (si se generó)

**Nota:** El instalador de Intel debería estar en el mismo directorio o en `src-tauri/target/x86_64-apple-darwin/release/bundle/`

## 🪟 Windows

**Estado:** Pendiente de generación

**Para generar:**
1. Ejecutar en Windows: `scripts\build-windows.bat`
2. O usar GitHub Actions (recomendado)

**Ubicación esperada:** `src-tauri/target/release/bundle/msi/` o `src-tauri/target/release/bundle/nsis/`

## 🐧 Linux

**Estado:** Pendiente de generación

**Para generar:**
1. Ejecutar en Linux: `./scripts/build-linux.sh`
2. O usar GitHub Actions (recomendado)

**Ubicación esperada:** `src-tauri/target/release/bundle/` (AppImage, deb, o rpm según la configuración)

---

## 🚀 Generar Todos los Instaladores con GitHub Actions

La forma más fácil de generar instaladores para todas las plataformas es usar GitHub Actions:

1. **Hacer push de un tag:**
   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   ```

2. **O ejecutar manualmente:**
   - Ve a la pestaña "Actions" en GitHub
   - Selecciona "Build Installers"
   - Haz clic en "Run workflow"
   - Elige "all" para todas las plataformas
   - Haz clic en "Run workflow"

Los instaladores estarán disponibles como:
- **Artifacts** descargables en la ejecución del workflow
- **Release** (si se ejecuta con un tag) con todos los instaladores adjuntos
