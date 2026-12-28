# Pedro Mesaglio — Portfolio

Sitio estático (HTML/CSS/JS plano, sin build) desplegado en Vercel: https://pedromesaglio.vercel.app

## Diseño: núcleo de IA
Un objeto protagonista guiado por el scroll: aparece armado, se despieza en cinco capas (AI Engineering, Backend, Data & Integration, Frontend, Cloud & DevOps) y se vuelve a armar en el contacto. Spec en `docs/superpowers/specs/2026-12-28-nucleo-ia-design.md`.

El núcleo no es 3D en vivo: son renders (generados con Gemini) recortados en capas con fondo transparente, movidos con `transform` y `opacity`.

## Estructura
- `index.html` — esqueleto, hero y panel de detalle
- `styles.css` — tokens, layout y efectos
- `core.js` — poses del núcleo según el scroll, manifiesto y capturas
- `spin.js` — giro de cada capa sobre su eje, dibujado en canvas a partir de los renders
- `desk.js` — red neuronal animada sobre el fondo de escritorio de la portada (`assets/escritorio/`)
- `objects.js` — objetos del escritorio (Mac, iPhone, chip, teclado): se arrastran y reaccionan al tocarlos
- `list.js` — secciones (stack, proyectos, experiencia, sobre mí, contacto)
- `data.js` — contenido ES/EN y aristas del grafo
- `graph.js` — vista de grafo (d3-force)
- `app.js` — modo lista/grafo, idioma, menú
- `assets/nucleo/` — `capa-1…5.webp` y `armado.webp`
- `assets/projects/` — capturas reales (solo pantallas públicas, sin datos de clientes)

## Correr local
```bash
python3 -m http.server 8000
```
