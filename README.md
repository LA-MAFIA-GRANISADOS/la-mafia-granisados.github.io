# La Mafia Granizados

- **Landing pública** (`index.html`): sabores, cómo llegar y botón "Hacer mi pedido". Fotos del Instagram del negocio en `img/`.
- **App de pedidos por QR** (`pedir/`): la app de siempre, ahora en su propia carpeta.
  Los QR viejos (`…/#mesa-5`) y `…/#barra` siguen funcionando: la landing los manda a `pedir/`.

# App de pedidos por QR (`pedir/`)

App web (PWA) para que los clientes pidan desde la mesa escaneando un código QR,
y la barra reciba y despache los pedidos en tiempo real.

## Pantallas
- **Menú (cliente):** destacado, categorías, vasos ilustrados por sabor.
- **Personalizador:** tamaño, nivel de picante, toppings, licor (con confirmación de mayoría de edad)
  e instrucciones. El vaso cambia en vivo con cada elección.
- **Encargo:** mesa o para llevar, nombre, forma de pago (efectivo, Nequi, Daviplata, tarjeta).
- **Seguimiento:** código del pedido (LM-123), estado en vivo (Recibido, Preparando, Listo, Entregado),
  QR del pedido y envío opcional por WhatsApp.
- **Barra (personal):** tablero con Nuevos / Preparando / Listos, cronómetro por pedido,
  sonido de pedido nuevo y ventas del día.
- **QR de mesas (personal):** genera e imprime un QR por mesa (`…/#mesa-5`).

## Acceso del personal
- Mantener presionado el logo 2 segundos, o abrir `…/#barra`.
- PIN por defecto: `1234` (cámbialo en `js/data.js` → `NEGOCIO.pinPersonal`).

## Configurar
Todo está en `pedir/js/data.js`: productos, precios, toppings, tamaños, WhatsApp de la tienda, número de mesas.
Si cambias archivos, sube `VERSION` en `pedir/sw.js`.

## Importante (demo)
Esta versión guarda los pedidos en el navegador: cliente y barra se sincronizan en el mismo equipo
(dos pestañas). Si la Barra no está abierta, el pedido del cliente avanza solo para la demostración.
Para usarlo con celulares de clientes reales se necesita un backend (por ejemplo Django + base de datos)
que reciba los pedidos y los envíe a la barra.

## Publicar en GitHub Pages
Sube los archivos a un repositorio público → Settings → Pages → rama `main` / root.
