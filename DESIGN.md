# Diseño de Vibrancy

Cómo se ve y se siente Vibrancy, y cómo se piensa una pantalla antes de construirla. Los valores
viven en `design/tokens.css`; este documento dice cuándo usarlos.

## Diseño de features

- **Feature, no parche.** Una feature resuelve un problema concreto de la clienta y además encaja
  en sus bordes con lo que ya existe y con lo que viene: se ve, se siente y se comporta como el
  resto de la tienda. Resolver solo el caso puntual (diseño táctico) es necesario, pero no es el
  diseño completo.
- **Primitivas primero.** Antes de construir, se busca la pieza básica que otras features pueden
  componer sin cambiarla (un personalizador, una tarjeta de producto, un movimiento). La feature
  es una composición de primitivas; si no alcanza, se discute la primitiva que falta antes de
  inventar una excepción.
- **Probar contra todos los casos.** Una primitiva se prueba contra las features conocidas
  (inicio, colección, sección, producto, admin) y contra
  una que nadie ha pedido todavía. La tabla muestra si sirve a más de un caso.
- **Coherencia al crecer.** Cada adición se revisa por lo que le cuesta al conjunto: carga mental,
  casos borde y consistencia. Si una feature necesita su propio color, letra, curva o patrón de
  interacción, está mal cortada.

## La marca

- **Tres referencias, una voz.** La sobriedad de una maison (Cartier, Tiffany), el impacto de una
  presentación de producto (Apple) y la calidez de un regalo hecho a mano (Mejuri, Pandora).
- **La pieza es la protagonista.** Cada vista tiene una sola imagen o una sola pieza dominante;
  el texto la acompaña, no compite con ella.
- **Pocas palabras.** Titulares de seis palabras o menos. Si una frase no ayuda a decidir o a
  sentir, sobra.

## Color

- **Blanco y dorado.** La página es blanca y la acción principal es dorada con texto en tinta. Los
  tokens conservan sus nombres: `porcelana` es el blanco y `granate` es el dorado de la acción.
- **Un granate por vista.** Solo el botón que lleva a comprar o a diseñar es granate. Si una vista
  parece necesitar dos, una de las dos acciones es secundaria.
- **Un solo neutro.** Hover, selección, bordes y subrayados son el mismo café cálido en
  transparencias fijas (5, 9, 12, 22 %). No se inventan grises nuevos.
- **El dorado no es color de texto.** Sobre blanco no se lee: va de fondo del botón principal, en
  las piezas, el logo, sus muestras y filetes finos.
- **Proporción 70 · 20 · 7 · 3.** Porcelana, tinta, lino y granate.

## Tipografía

- **Una sola familia.** General Sans para todo, como Geist en Alibio. No se agrega una segunda
  letra para "dar personalidad": la personalidad sale de cómo se compone.
- **Dos pesos.** 400 y 500. Nada en negrita: la jerarquía sale del tamaño y el color.
- **Títulos grandes, apretados y con punto.** Los roles grandes van en 500 con tracking negativo
  y terminan en punto ("Relicario Corazón."). Sin mayúsculas sostenidas.
- **Un tamaño por rol** (`hero`, `display`, `headline`, `title`, `body`, `caption`, `label`), cada uno
  con su interlineado. No hay tamaños sueltos.
- **Las letras de grabado no son tipografía de la interfaz.** Manuscrita (Cookie), Cursiva
  (Courgette) y Clásica (Georgia) son material del producto: solo aparecen sobre la pieza y en el
  selector de letra, nunca en títulos ni botones.

## Imagen

- **Una sola luz.** Todas las fotos de producto sobre fondo lino, misma luz y mismo ángulo. Una
  foto que no cumple no se publica.
- **Esquinas suaves.** 6, 10, 14 y 24 px según el tamaño; botones, chips y muestras de metal en
  píldora. Sin sombras, salvo en capas flotantes.
- **Producto puesto.** Cada pieza tiene al menos una foto en uso (en la mano, en el cuello, en las
  llaves).

## Movimiento

El movimiento explica qué pasó; nunca decora. Toda la tienda usa tres curvas (`entrar`, `salir`,
`mover`) y cinco duraciones (120, 240, 420, 700 y 900 ms), y toda animación es una de cinco
primitivas:

| Primitiva | Qué comunica | Cómo se mueve | Dónde |
| --- | --- | --- | --- |
| **Revelar** | Algo nuevo entra a la vista | 12 px hacia arriba + opacidad, 700 ms `entrar`, 60 ms entre hermanos (máx. 6); al entrar en pantalla, no al cargar | Secciones, grillas, pasos que se habilitan, ítems de la bolsa |
| **Responder** | Te escuché | Press a 0.97–0.985 en 120 ms; hover y selección en 240 ms | Botones, opciones, campos, tarjetas |
| **Transformar** | La misma cosa cambió | En su sitio, sin salir de la vista: fundido entre estados (metal, 700 ms `mover`), conteo de cifras (precio, 420 ms), texto que se reemplaza deslizando (420 ms) | Pieza, precio, totales, estado del pedido |
| **Continuar** | Es la misma pieza en otro lugar | El elemento viaja de su origen a su destino en arco, 900 ms `mover`; el destino responde al llegar | Tarjeta → producto, pieza → bolsa, cajón de la bolsa |
| **Brillar** | Es metal, es real | Un reflejo cruza la pieza una vez, 1.1 s `mover`; también el láser que graba el texto al dejar de escribir | Al elegir metal, al terminar el grabado, al confirmar el pedido |

- **Una cosa se mueve a la vez** en cada región. Si dos animaciones compiten, una espera.
- **El movimiento nace de la causa.** Lo que la clienta tocó es lo que se mueve; nada se anima
  solo al cargar la página, salvo el logo y el titular del inicio (el logo entra girando, como en la primera tienda, y lo cruza un brillo).
- **Solo `transform`, `opacity` y `clip-path`.** Nunca alto, ancho ni posición: se siente pesado.
- **Sin rebotes ni resortes.** El lujo se asienta; no rebota.
- **Una animación nueva se arma con estas cinco.** Si no se puede, se discute antes de agregar
  una sexta primitiva.
- **Se respeta `prefers-reduced-motion`:** todo pasa a un fundido inmediato y la pieza no viaja.

## Producto

- **La tienda es un catálogo.** Se elige la pieza en la web y se personaliza y se paga por
  WhatsApp. Cada vista tiene una sola acción granate: "Personalizar por WhatsApp" (o "Ver
  colección" en el inicio), con el mensaje ya escrito.
- **El catálogo se edita en el admin.** Secciones, productos, precios y fotos viven en Supabase
  (`catalogo_secciones`, `catalogo_productos`, bucket `catalogo`) y se cambian en `/admin/catalogo`,
  sin desplegar. Un producto nuevo nunca crea un componente. Mientras no hay foto, el escenario
  queda en lino, sin texto.
- **Secciones, no una sola pieza.** El inicio abre con la marca; ninguna pieza domina la entrada.
- **La historia se cuenta con las piezas.** Entre la marca y las secciones, el inicio tiene tres
  capítulos (`CAPITULOS` en `app/page.tsx`): una foto de producto, un título y una sola línea
  cada uno. Nada de párrafos.
- **Texto mínimo.** Cada vista muestra nombre, precio y una acción; nada de lemas, introducciones
  ni párrafos explicativos. El producto lleva una sola línea de entrega bajo el botón; el detalle
  de entrega y envíos (`ENTREGA`) vive en `llms.txt` y `catalogo.json`. Comisiones y condiciones
  internas del equipo comercial nunca van en la web.

## Dónde vive

| Qué | Archivo |
| --- | --- |
| Tokens (color, tipo, radios, movimiento) | `design/tokens.css` |
| Primitivas de movimiento | `components/sistema/movimiento.tsx` |
| Botones | `components/sistema/boton.tsx` |
| Escenario y tarjetas | `components/sistema/catalogo.tsx` |
| Enlace a WhatsApp (con conteo de clics) | `components/sistema/whatsapp.tsx` |
| Imágenes para compartir | `lib/og.tsx` |
| Catálogo: lectura y tipos | `lib/catalogo.ts` (datos en Supabase, esquema en `supabase/catalogo.sql`) |
| Panel del catálogo | `app/admin/catalogo/` |
| Vistas para agentes (llms.txt, JSON, schema.org) | `lib/sitio.ts` |
