# Pedro Mesaglio — Portfolio

Sitio estático (HTML/CSS/JS plano, sin build) desplegado en Vercel: https://pedromesaglio.vercel.app

## Dirección de diseño: "cielo de medianoche a través de vidrio" (estilo Air)
Los fondos salen del mundo de un AI Engineer: un **cielo continuo de nubes de embeddings** dibujado en código (`sky.js`), una sola capa fija con clusters de miles de puntos luminosos unidos a sus vecinos más cercanos. Rota con el cursor y con el scroll, y cambia de color de sección en sección (azul → violeta → índigo → crepúsculo). Los productos viven en tarjetas claras (Haze) que flotan sobre ese cielo. Tipografía, tres voces: **Big Shoulders Display 900** (nombres y carteles), **Instrument Serif** en redondo e itálica (frases importantes y una palabra de acento por título) e **Instrument Sans** variable (texto e interfaz, con peso afinado sobre fondos oscuros). Escala por roles (14 · 17 · 20 · 24–30 · 32–46 serif · 44–76 títulos · display), tracking por tamaño, `text-wrap: balance/pretty` y números tabulares.

## Estructura
- `index.html` — esqueleto, hero y panel de detalle
- `styles.css` — tokens, layout y efectos
- `data.js` — contenido (ES/EN), aristas del grafo y textos de interfaz
- `sky.js` — cielo fijo de nubes de embeddings (canvas), con tono por sección (`data-tone`)
- `showcase.js` — ventana con pestañas que recorre SecretarIA, Edisolutions y Mueble Libre con capturas reales (2 por proyecto)
- `constellation.js` — mapa del hero (proyectos ↔ tecnologías, parallax con el cursor)
- `graph.js` — vista de grafo completa (d3-force) con panel de detalle
- `list.js` — vista de lista (Proyectos, Sobre mí, Experiencia, Skills, Contacto)
- `fx.js` — letras del nombre, títulos con máscara, cursor, capítulos, inclinación de la ventana
- `app.js` — modo lista/grafo, idioma, menú, scroll
- `assets/` — CV y `assets/projects/` (capturas reales de los productos)

## Efectos
Todo usa solo `transform`/`opacity`/`clip-path` y se desactiva con `prefers-reduced-motion`. El contenido nunca queda oculto si el JS falla.

## Correr local
```bash
python3 -m http.server 8000
```

## Capturas
Salen de las apps corriendo en local, solo pantallas públicas (landing de SecretarIA, landing y panel de ejemplo de Edisolutions, home y ficha de Mueble Libre). No hay datos de clientes. Para actualizarlas, levantar cada app y volver a capturar a 1440×900.
