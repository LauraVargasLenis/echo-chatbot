# Echo RIWI — 3 modelos OpenRouter + compañeros animados

Interfaz responsive en HTML, CSS y JavaScript (sin framework) con función de servidor en Vercel para OpenRouter. Incluye tres modelos de IA, dictado por voz, enlace al asesor y dos **personajes SVG originales** que se pueden elegir por separado o juntos.

## Qué puedes hacer

- **Elegir personaje** desde las pastillas **Wally / Eva / Ambos**. La conversación existente sigue visible y el historial se conserva.
- **Elegir modelo** en el selector del encabezado. Nemotron 3 Ultra es el predeterminado. Puedes cambiar de modelo sin borrar el historial.
- **Saludar a los personajes:** al pasar el cursor o enfocarlos con el teclado aparece un globo. Al hacer clic o tocarlos se reproduce un saludo y una animación corta.
- **Pantallas grandes:** los personajes viven en un panel a la derecha del chat.
- **Tabletas y celulares:** se muestran en un pequeño widget flotante en el borde inferior derecho; pulsa **✕** para ocultarlo y **✦** para recuperarlo.
- **Accesibilidad:** botones con etiquetas, estado anunciado a lectores de pantalla, movimiento reducido si así lo indica el sistema.
- **Voz:** el micrófono transcribe con Web Speech API cuando el navegador la admite.
- **Asesor:** el enlace «Hablar con un asesor» abre `https://meet.google.com/ypn-jseq-jon`.

Los robots son ilustraciones **originales en SVG**, inspiradas en el concepto de un explorador mecánico y una asistente futurista. No usan imágenes oficiales de películas ni requieren descargas externas de personajes.

## Modelos disponibles

1. NVIDIA Nemotron 3 Ultra (principal): `nvidia/nemotron-3-ultra-550b-a55b:free`
2. ScaleDown Toolcall Fast: `scaledown/toolcall-fast:free`
3. Meta Muse Ember 1.1: `meta/muse-ember-1.1:free`

ScaleDown Toolcall Fast es un modelo diseñado para herramientas. El backend intenta obtener su texto mediante una llamada a herramienta, por lo que su funcionamiento como chatbot depende del proveedor. Si no responde, prueba los otros modelos.

## Estructura

```text
chatbot_clan_riwi/
├── index.html          # HTML + dibujos SVG de Wally y Eva
├── css/styles.css      # Layout desktop/mobile y animaciones CSS
├── js/app.js           # Chat, micrófono, modelos y selector de personajes
├── api/chat.js         # API segura OpenRouter y tono por personaje
├── .env.example        # Ejemplo de variable
└── .gitignore          # Excluye .env.local
```

## Ejecutarlo en tu computador

1. Abre la carpeta del proyecto en Visual Studio Code.
2. Crea o conserva el archivo `.env.local` **en la raíz** con `OPENROUTER_API_KEY=TU_CLAVE_REAL`.
3. Ejecuta `vercel dev` desde la raíz del proyecto (instala Vercel CLI e inicia sesión si te lo solicita).
4. Abre la URL que indique Vercel, normalmente `http://localhost:3000`.
5. Prueba las selecciones de modelos y de personajes. Presiona el micrófono para dictar, si tu navegador lo admite.

**No uses Live Server para probar la IA:** Live Server no ejecuta `/api/chat`.

## Cambios de archivos sobre la versión anterior

- `index.html`: nuevo selector de personajes, panel, robots SVG y botón para ocultar.
- `css/styles.css`: diseños de escritorio/móvil y animaciones (saludo, levitación, pestañeo, movimiento del brazo).
- `js/app.js`: selección de personajes y control de los saludos, sin borrar el historial.
- `api/chat.js`: instrucción de estilo de respuesta según el personaje elegido, sin sustituir el modelo.

**El archivo `.env.local` NO se incluye en el ZIP** por seguridad. Conserva el que ya te funciona, o crea uno nuevo sin publicarlo.

## Importante antes de publicar

Configura `OPENROUTER_API_KEY` en las variables de entorno de Vercel. La clave debe permanecer en el servidor. El frontend no debe recibirla y `.env.local` no se sube a GitHub.

La selección de «Ambos» **no ejecuta dos modelos ni duplica las consultas**: utiliza el modelo de OpenRouter seleccionado y un estilo de respuesta combinado. La interfaz conserva el historial en memoria durante la sesión de la pestaña y envía los últimos ocho mensajes al backend.

Las API de los modelos gratuitos pueden presentar límites y caídas. Este prototipo de clase no incorpora autenticación, limitación de solicitudes ni una base de conocimiento institucional; evita información privada y añade protección contra abuso antes de publicarlo ampliamente. El modelo no tiene acceso al calendario real de RIWI y puede equivocarse.

# Autores
- Laura Vargas Lenis
- Alejandro Cardona Areiza