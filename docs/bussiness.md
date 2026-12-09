# WhoGoal · Reglas y alcance del producto

## Propuesta

**Guess the player. Prove your football IQ.** WhoGoal propone un reto rápido para aficionados al fútbol. El jugador reconoce figuras actuales y de otras épocas a partir de un retrato. Cada partida termina con una imagen que se puede enviar a amigos como reto.

## Recorrido de una partida

1. La primera tarjeta aparece al abrir el juego. Se seleccionan aleatoriamente diez futbolistas sin repetir, respetando el número de plazas de cada dificultad.
2. Cada tarjeta presenta el retrato, el número de ronda y el nivel. El marcador de arriba muestra los aciertos acumulados y la secuencia de rondas.
3. En las rondas 1 y 2 aparecen cuatro opciones de nivel fácil. En la ronda 3 aparecen cuatro opciones de nivel medio. La respuesta correcta cambia de posición entre partidas.
4. En la ronda 4 se escribe el nombre de un futbolista de nivel medio. De la ronda 5 a la 10 se escribe el nombre de uno difícil. El campo acepta una respuesta por ronda.
5. Tras cada intento, el juego muestra si fue correcto, revela el nombre y presenta nacionalidad, posición y clubes destacados. La persona decide cuándo avanzar.
6. La partida termina tras la décima ronda, incluso si ya se alcanzaron cinco aciertos. Con **5–10** aciertos se gana. Con **0–4** se puede revisar el resultado y volver a jugar.

Los distractores de cada pregunta de selección salen del mismo nivel. Un jugador que aparece como distractor puede ser el retrato de una ronda posterior. La dificultad refleja el reconocimiento esperado entre aficionados y puede ajustarse jugando con personas de distintas edades y regiones.

## Respuestas escritas

El catálogo define el nombre y alias aceptados de cada futbolista. La comparación normaliza mayúsculas, tildes, puntuación y espacios. Por ejemplo, `Luka Modric` coincide con `Luka Modrić` y `Heung-min Son` coincide mediante un alias del catálogo.

El juego tolera una edición a partir de cinco caracteres y dos a partir de nueve caracteres, tomando la longitud menor entre la respuesta y el alias. Una edición puede agregar, quitar o sustituir un carácter, o intercambiar dos adyacentes. Así, `Riquleme` identifica a Riquelme con un intercambio. Los alias de hasta cuatro caracteres se aceptan por coincidencia exacta después de normalizarse.

La comparación incluye todo el catálogo. Si dos jugadores quedan a la misma distancia mínima, la respuesta se marca como incorrecta. Una coincidencia exacta con otro jugador también se marca como incorrecta. Esta regla permite corregir errores comunes y evita premiar fragmentos muy cortos o respuestas ambiguas. Para aceptar una variante habitual que quede fuera del margen, se agrega como alias explícito.

## Resultado y alcance técnico

El resultado muestra el marcador sobre diez, el desenlace, la secuencia de aciertos y fallos y un repaso de los jugadores. La tarjeta exportada incluye el marcador y la secuencia, sin retratos ni nombres. El navegador genera el PNG de 1080 × 1080 con Canvas. En contextos compatibles con Web Share se puede enviar el archivo desde el menú nativo. La descarga PNG permite compartirlo manualmente por cualquier canal que acepte imágenes.

La aplicación se sirve como archivos estáticos y valida todo en el navegador. El estado se guarda en memoria durante la partida. El producto funciona sin base de datos, cuentas, ranking ni servicios externos en tiempo de juego. El catálogo se entrega con la aplicación y puede inspeccionarse en el navegador. Por ello, el resultado está pensado para el juego casual entre amigos.

## Mantenimiento del catálogo

El catálogo tiene **200 futbolistas** de distintas épocas y selecciones. Incluye 24 fáciles, 70 medios y 106 difíciles. Para que siempre pueda construirse una partida, el catálogo necesita al menos cuatro jugadores fáciles, cuatro medios y seis difíciles.

1. Agrega un objeto en `players/players.json` con un identificador único, nombre, alias, dificultad, nacionalidad, código de selección, posición, año de nacimiento y clubes destacados. Los clubes son una selección de la trayectoria.
2. Agrega el retrato en `faces/` y enlázalo con `portrait.file`. Registra la página de origen, autor, licencia, enlace a la licencia y cambios realizados. Si el recorte necesita otro encuadre, usa `portrait.focus` con un valor CSS como `50% 25%`.
3. Usa una fotografía donde se vea bien el rostro en móvil y escritorio. Revisa el retrato y evita alias compartidos entre jugadores cuando tengan significados diferentes.
4. Ejecuta `npm test` y completa una partida para revisar la dificultad y el formato.

Los retratos iniciales proceden de Wikimedia Commons. Cada ficha del catálogo enlaza a la fuente de los datos biográficos y conserva la atribución de la fotografía. Las imágenes se redimensionaron y se convirtieron a WebP. Algunos retratos también se recortaron para destacar el rostro. Sus licencias individuales figuran en **Photo credits**.
