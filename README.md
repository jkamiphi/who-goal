# WhoGoal

> Guess the player. Prove your football IQ.

WhoGoal es un juego web de reconocimiento de futbolistas. Cada partida muestra 10 tarjetas con retratos de jugadores distintos. Tienes un intento por tarjeta y ganas si terminas con **5 aciertos o más**.

| Rondas | Dificultad | Cómo respondes |
| --- | --- | --- |
| 1–2 | Fácil | Elige entre cuatro opciones |
| 3 | Media | Elige entre cuatro opciones |
| 4 | Media | Escribe el nombre |
| 5–10 | Difícil | Escribe el nombre |

El juego acepta nombres, apellidos y apodos registrados. Las respuestas escritas toleran errores leves cuando identifican con claridad a un solo jugador. Al terminar puedes descargar una tarjeta PNG de 1080 × 1080 o compartirla desde un navegador compatible con el envío de archivos.

## Inicio rápido

Requiere Node.js 20 o superior y npm. Ejecuta estos comandos desde la raíz de la workspace. La app no requiere instalar dependencias ni configurar variables de entorno.

```sh
npm run dev
npm test
npm run build
```

- **Desarrollo.** Abre [http://127.0.0.1:4173](http://127.0.0.1:4173) después de ejecutar `npm run dev`. Puedes cambiar el puerto con `PORT=4300 npm run dev`.
- **Pruebas.** `npm test` ejecuta los archivos `tests/*.test.js` con `node:test`. La suite cubre la secuencia de rondas, la corrección de respuestas, la puntuación y la integridad de los retratos. El proyecto todavía no fija una meta de cobertura porcentual.
- **Compilación.** `npm run build` prepara los archivos estáticos en `dist/`. Para revisar esa salida en local, ejecuta `npm run dev -- --dist`.

## GitHub Pages

1. Sube el contenido de la workspace a un repositorio de GitHub.
2. En **Settings → Pages → Build and deployment**, elige **GitHub Actions** como origen.
3. Abre **Actions → Deploy WhoGoal to GitHub Pages → Run workflow** para el primer despliegue. Cada push a `main` ejecuta el flujo automáticamente.

El flujo prueba el catálogo y el juego, crea `dist/` y publica ese directorio. La URL aparece en el entorno `github-pages` al finalizar. Los recursos usan rutas relativas, así que también funcionan en sitios de proyecto como `https://TU-USUARIO.github.io/who-goal/`.

[Guía oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` y `src/` | Interfaz, reglas, validación y generación de la tarjeta PNG |
| `players/players.json` | 200 jugadores con alias, dificultad, selección, posición, año de nacimiento, clubes destacados y créditos |
| `faces/` | Un retrato WebP por jugador |
| `assets/` | Tipografías locales, licencias e icono |
| `tests/` | Casos de prueba que usan el catálogo real como datos de prueba |
| `scripts/` | Servidor local y preparación de la distribución estática |
| `docs/bussiness.md` | Alcance, reglas del producto y guía para ampliar el catálogo |

El estado de la partida vive en la pestaña. Recargar inicia una partida nueva. Los créditos y las licencias aparecen en **Photo credits** y en el catálogo.

[Leer las reglas y el alcance del producto](docs/bussiness.md)
