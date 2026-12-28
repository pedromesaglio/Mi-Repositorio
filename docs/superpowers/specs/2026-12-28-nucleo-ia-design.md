# Diseño: Núcleo de IA

## Para qué

Que el portfolio se vea increíble y sorprenda con los efectos, con el lenguaje de [oryzo.ai](https://oryzo.ai) como referencia: un objeto 3D protagonista guiado por el scroll, tipografía enorme y luz. Tiene que seguir mostrando quién es Pedro (AI Engineer full-stack), qué construyó y cómo contactarlo.

No es: una copia de Oryzo (ni su objeto, ni sus textos, ni sus imágenes), un cambio a framework, ni una demo vistosa que esconda el contenido.

## El recorrido

| # | Momento | Qué se ve | Contenido |
|---|---------|-----------|-----------|
| 1 | Entrada | El núcleo flota, gira y sigue apenas al cursor; nombre gigante | Nombre, frase, "Ver proyectos", CV |
| 2 | Manifiesto | El núcleo se acerca; el texto se ilumina palabra por palabra | Sobre mí, en pocas líneas |
| 3 | Despiece | Se abre en 5 capas; una se destaca por vez | Modelos y agentes · Backend · Datos · Frontend · Nube (tecnologías de `data.js`) |
| 4 | Proyectos | Las capas se corren a un costado; las capturas entran con profundidad | SecretarIA, Edisolutions, Mueble Libre |
| 5 | Trayectoria | El núcleo queda chico y quieto; lectura limpia | Experiencia, estudios, idiomas |
| 6 | Cierre | El núcleo se vuelve a armar y se enciende el borde de colores | Contacto y CV, nombre gigante |

## El objeto

Una pieza mecánica de 5 discos apilados (metal oscuro, vidrio y una luz interior), dibujada por código con Three.js. No usa modelos ni fotos externos.

## Estilo

- Fondo oscuro y cálido, texto color hueso, un solo acento; el borde de colores solo en el despiece y el cierre.
- Pocas palabras por pantalla; párrafos cortos, sin cajas blancas.
- Tipografía final: la define la pasada con las skills, partiendo de las tres voces actuales.
- Microinteracciones con el criterio de Emil Kowalski; revisión con taste e impeccable.

## Técnica

- HTML, CSS y JS sin build. Three.js como módulo ES desde CDN, con versión fija.
- Scroll nativo (sin secuestrarlo): la posición del scroll mueve la escena.
- Se mantienen: ES/EN, vista de grafo, panel de detalle, descarga del CV, contenido en `data.js`.
- Se reemplazan: el cielo de embeddings y el mapa de tecnologías del hero.

## Celular, accesibilidad y rendimiento

- Celular: mismo recorrido, menos detalle y resolución limitada.
- "Reducir movimiento": núcleo quieto y todo el texto visible.
- Sin WebGL o si falla el CDN: la página se lee completa sin el 3D.
- El render se pausa cuando no se ve. Objetivo: fluido en la notebook y en un celular de gama media.

## Caminos considerados

1. **Núcleo 3D que se despieza (elegido).** Sólido, cuenta el stack. Contra: sin el realismo fotográfico de un render profesional.
2. **Esfera de partículas.** Espectacular al formar palabras, menos concreta.
3. **Laptop 3D con capturas.** Clara, pero literal.

## Cómo se trabaja y se verifica

- Primero se guarda el rediseño actual (sin commitear) en una rama local; el trabajo nuevo va en otra.
- Playwright CLI (`@playwright/cli`): capturas en escritorio y celular, ES/EN, grafo, reducir movimiento y consola sin errores.
- Nada se publica: el push a `main` (deploy en Vercel) queda a decisión de Pedro después de ver la preview local.
