/* ============================================================
   CONFIGURACIÓN DEL NEGOCIO
   Cambia aquí el menú, precios, WhatsApp y el PIN del personal.
   Los productos marcados con real:true salen de su Instagram;
   el resto son de ejemplo para la demostración.
   ============================================================ */

const NEGOCIO = {
  nombre: 'La Mafia Granizados',
  ciudad: 'Duitama',
  direccion: 'Transversal 21 #20A-23, junto al Oka Pollo del Romboy de San José',
  instagram: 'https://www.instagram.com/lamafiagranizados/',
  whatsapp: '573000000000',   // Número de la tienda con 57 adelante (cámbialo)
  pinPersonal: '1234',        // PIN para entrar a la Barra y a los QR de mesas
  mesas: 8,
  metaDiaria: 700000,      // Meta de ventas del día para el panel
  margen: 0.62             // % aproximado de ganancia sobre la venta (para 'Ganancia estimada')
};

const CATEGORIAS = [
  { id: 'todos', nombre: 'Todo' },
  { id: 'navidad', nombre: 'Navidad' },
  { id: 'picantes', nombre: 'Picantes' },
  { id: 'cremosos', nombre: 'Cremosos' },
  { id: 'clasicos', nombre: 'Clásicos' },
  { id: 'licor', nombre: 'Con licor' }
];

/* colores: [arriba, abajo] para el brillo · capas: sabores del vaso de arriba hacia abajo [nombre, color]
   lleva: lo que contiene (se muestra al cliente) · paleta: color de la paleta o null
   Las capas y lo que lleva cada uno son de ejemplo: ajústalos con la receta real. */
const PRODUCTOS = [
  /* foto: el vaso real recortado de su Instagram (carpeta img/vasos de la raíz del sitio) */
  {
    id: 'navidena', foto: '../img/vasos/navidad.webp', capas: [['Fresa', '#FF4D7E'], ['Crema', '#FFF1F3'], ['Fresa', '#D0182F']], lleva: ['Granizado cremoso de fresa', 'Crema batida', 'Bastón de caramelo', 'Paleta', 'Gomitas navideñas'], fruta: 'fresa', insumos: { pulpaFresa: 1, leche: 1, paleta: 1 },  nombre: 'Edición Navideña', cat: 'navidad', precio: 16000, real: true,
    tag: 'Solo en diciembre',
    desc: 'Cremoso de fresa con bastón de caramelo, paleta y gomitas navideñas. Con o sin licor.',
    colores: ['#FF4A5C', '#BE0A22'], paleta: '#FF2E63', crema: true, picante: 0, licorOk: true
  },
  {
    id: 'grinch', foto: '../img/vasos/grinch.webp', capas: [['Limón', '#D9F99D'], ['Crema', '#F7FEE7'], ['Limón', '#65A30D']], lleva: ['Granizado cremoso de limón', 'Crema batida', 'Bastón de caramelo', 'Paleta', 'Gomitas'], fruta: 'limon', insumos: { limon: 2, leche: 1, paleta: 1 },  nombre: 'Edición Grinch', cat: 'navidad', precio: 16000,
    tag: 'Solo en diciembre',
    desc: 'La navideña en verde: limón, crema, bastón de caramelo y gomitas por encima.',
    colores: ['#9BE84F', '#2C9C3B'], paleta: '#FF2E63', crema: true, picante: 0, licorOk: true
  },
  {
    id: 'picante', foto: '../img/vasos/picante.webp', capas: [['Mango', '#FFB31A'], ['Maracuyá', '#FFD23F'], ['Chamoy', '#D0182F']], lleva: ['Granizado de mango y maracuyá', 'Paleta de lulo-mango', 'Chamoy', 'Tajín en el borde', 'Trocitos de mango'], fruta: 'mango', insumos: { pulpaMango: 1, paleta: 1 },  nombre: 'El Picante', cat: 'picantes', precio: 15000, real: true,
    tag: 'Favorito de la familia',
    desc: 'Granizado de mango con paleta de lulo mango, chamoy y Tajín en el borde.',
    colores: ['#FFB31A', '#FF6A00'], paleta: '#FFD23F', crema: false, picante: 2, licorOk: true
  },
  {
    id: 'dracula', capas: [['Fresa', '#FF4D7E'], ['Vainilla', '#FFE4EC'], ['Frutos rojos', '#B3122B']], lleva: ['Base cremosa', 'Paleta Drácula', 'Sirope de fresa', 'Crema batida', 'Frutos rojos'], fruta: 'fresa', insumos: { paletaDracula: 1, leche: 1 },  nombre: 'Edición Drácula', cat: 'cremosos', precio: 16000, real: true,
    tag: 'Edición limitada',
    desc: 'Cremoso, con el sabor inigualable de la paleta Drácula. Presentación de 16 onzas.',
    colores: ['#FF5C8A', '#C8102E'], paleta: '#FF2E63', crema: true, picante: 0, licorOk: false
  },
  {
    id: 'padrino', capas: [['Fresa', '#FF8FB1'], ['Leche condensada', '#FFF3DC'], ['Fresa intensa', '#E0245E']], lleva: ['Fresa natural', 'Leche condensada', 'Crema batida', 'Galleta triturada'], fruta: 'fresa', insumos: { pulpaFresa: 1, leche: 1 },  nombre: 'El Padrino', cat: 'cremosos', precio: 14000,
    tag: 'Una oferta que no podrás rechazar',
    desc: 'Fresa con leche condensada, crema batida y trozos de galleta.',
    colores: ['#FF8FB1', '#E0245E'], paleta: null, crema: true, picante: 0, licorOk: false
  },
  {
    id: 'blue', capas: [['Chicle', '#8FDBFF'], ['Mora azul', '#2563EB'], ['Uva', '#7C3AED']], lleva: ['Granizado de chicle', 'Sirope de mora azul', 'Toque de uva', 'Gomitas ácidas'], fruta: 'mora', insumos: { jarabeAzul: 1 },  nombre: 'Blue Mafia', cat: 'clasicos', precio: 12000,
    tag: 'Frío como el jefe',
    desc: 'Granizado azul de chicle con gomitas ácidas por encima.',
    colores: ['#38BDF8', '#1D4ED8'], paleta: null, crema: false, picante: 0, licorOk: true
  },
  {
    id: 'verde', capas: [['Limón', '#EEFF9E'], ['Kiwi', '#9BE23B'], ['Hierbabuena', '#3FA34D']], lleva: ['Limón natural', 'Kiwi', 'Hierbabuena', 'Escarcha de azúcar'], fruta: 'limon', insumos: { limon: 2 },  nombre: 'Limón Sicilia', cat: 'clasicos', precio: 11000,
    tag: 'Refrescante',
    desc: 'Limón con hierbabuena y escarcha de azúcar.',
    colores: ['#B6FF3B', '#3FA34D'], paleta: null, crema: false, picante: 0, licorOk: true
  },
  {
    id: 'tamarindo', capas: [['Mango biche', '#FFC94D'], ['Tamarindo', '#D9822B'], ['Chamoy', '#7A1E12']], lleva: ['Pulpa de tamarindo', 'Mango biche', 'Chamoy', 'Tajín', 'Banderilla enchilada'], fruta: 'tamarindo', insumos: { tamarindo: 1 },  nombre: 'Tamarindo Loco', cat: 'picantes', precio: 14000,
    tag: 'Pica rico',
    desc: 'Tamarindo con chamoy, Tajín y banderilla de dulce enchilado.',
    colores: ['#D9822B', '#7A3E12'], paleta: '#C2410C', crema: false, picante: 3, licorOk: true
  },
  {
    id: 'cuba', capas: [['Limón', '#E9FF9A'], ['Cola', '#7A3A12'], ['Cola oscura', '#2B1408']], lleva: ['Granizado de cola', 'Zumo de limón', 'Ron (1 shot)', 'Rodaja de limón'], fruta: 'limon', insumos: { cola: 1, ron: 1 },  nombre: 'Cuba Libre', cat: 'licor', precio: 18000,
    tag: 'Solo mayores de 18',
    desc: 'Granizado de cola con limón y ron.',
    colores: ['#8B4513', '#2B1408'], paleta: null, crema: false, picante: 0, licorOk: true, conLicor: true
  },
  {
    id: 'mojito', capas: [['Hierbabuena', '#E3FFB0'], ['Limón', '#A3E635'], ['Hierbabuena', '#4D7C0F']], lleva: ['Limón', 'Hierbabuena fresca', 'Ron blanco (1 shot)', 'Azúcar'], fruta: 'limon', insumos: { limon: 2, ron: 1 },  nombre: 'Mojito del Capo', cat: 'licor', precio: 18000,
    tag: 'Solo mayores de 18',
    desc: 'Limón, hierbabuena y ron blanco, bien frío.',
    colores: ['#D9F99D', '#65A30D'], paleta: null, crema: false, picante: 0, licorOk: true, conLicor: true
  }
];

const TAMANOS = [
  { id: 12, nombre: '12 oz', extra: -2000, escala: .86 },
  { id: 16, nombre: '16 oz', extra: 0, escala: 1 },
  { id: 24, nombre: '24 oz', extra: 5000, escala: 1.14 }
];

const TOPPINGS = [
  { id: 'gomitas', nombre: 'Gomitas', precio: 1500 },
  { id: 'chamoy', nombre: 'Chamoy', precio: 1000 },
  { id: 'tajin', nombre: 'Tajín en el borde', precio: 1000 },
  { id: 'leche', nombre: 'Leche condensada', precio: 1500 },
  { id: 'crema', nombre: 'Crema batida', precio: 2000 },
  { id: 'paleta', nombre: 'Paleta extra', precio: 3000 }
];

const PRECIO_LICOR = 4000;

const PAGOS = [
  { id: 'efectivo', nombre: 'Efectivo' },
  { id: 'nequi', nombre: 'Nequi' },
  { id: 'daviplata', nombre: 'Daviplata' },
  { id: 'tarjeta', nombre: 'Tarjeta' }
];

/* Personal de la barra (para que el cliente califique a quien lo atendió).
   Nombres de ejemplo: cámbialos por los reales. */
const EQUIPO = [
  { id: 'kevin', nombre: 'Kevin', color: '#FF2E88' },
  { id: 'laura', nombre: 'Laura', color: '#8B5CF6' },
  { id: 'santi', nombre: 'Santi', color: '#FF7A1A' }
];

const ETIQUETAS_RESENA = ['Súper rápido', 'Buen sabor', 'Muy amable', 'Bien servido', 'Buena música', 'Volvería'];

/* Ruleta de la Mafia: una jugada por día en cada celular.
   peso = probabilidad relativa */
const RULETA = [
  { nombre: '10% OFF', tipo: 'pct', valor: 10, color: '#FF2E88', peso: 3 },
  { nombre: 'Gomitas gratis', tipo: 'topping', id: 'gomitas', color: '#8B5CF6', peso: 3 },
  { nombre: 'Sigue intentando', tipo: 'nada', color: '#23232F', peso: 2 },
  { nombre: '15% OFF', tipo: 'pct', valor: 15, color: '#FF7A1A', peso: 1 },
  { nombre: 'Chamoy gratis', tipo: 'topping', id: 'chamoy', color: '#B6FF3B', peso: 3 },
  { nombre: 'Mañana otra', tipo: 'nada', color: '#14141C', peso: 2 },
  { nombre: '$3.000 OFF', tipo: 'valor', valor: 3000, color: '#FFD23F', peso: 2 },
  { nombre: 'Crema gratis', tipo: 'topping', id: 'crema', color: '#38BDF8', peso: 2 }
];

/* Tarjeta de la Familia: cada granizado es un sello. Al completar, uno gratis. */
const SELLOS_PREMIO = 8;

/* Inventario (stock inicial de ejemplo). Cada venta descuenta automáticamente:
   el vaso según el tamaño, 1 pitillo, hielo, los insumos del sabor y los toppings. */
const INSUMOS = [
  { id: 'vaso12', nombre: 'Vasos 12 oz', unidad: 'und', stock: 80, minimo: 30, color: '#38BDF8' },
  { id: 'vaso16', nombre: 'Vasos 16 oz', unidad: 'und', stock: 140, minimo: 40, color: '#38BDF8' },
  { id: 'vaso24', nombre: 'Vasos 24 oz', unidad: 'und', stock: 45, minimo: 20, color: '#38BDF8' },
  { id: 'pitillo', nombre: 'Pitillos', unidad: 'und', stock: 260, minimo: 60, color: '#FF2E88' },
  { id: 'hielo', nombre: 'Hielo', unidad: 'kg', stock: 38, minimo: 10, color: '#BDEBFF', porVaso: 0.35 },
  { id: 'pulpaMango', nombre: 'Pulpa de mango', unidad: 'porc', stock: 28, minimo: 10, color: '#FFB31A' },
  { id: 'pulpaFresa', nombre: 'Pulpa de fresa', unidad: 'porc', stock: 22, minimo: 10, color: '#FF5C8A' },
  { id: 'jarabeAzul', nombre: 'Jarabe azul', unidad: 'porc', stock: 2, minimo: 8, color: '#1D4ED8' },
  { id: 'limon', nombre: 'Limones', unidad: 'und', stock: 46, minimo: 15, color: '#B6FF3B' },
  { id: 'tamarindo', nombre: 'Pulpa de tamarindo', unidad: 'porc', stock: 14, minimo: 6, color: '#D9822B' },
  { id: 'cola', nombre: 'Gaseosa cola', unidad: 'porc', stock: 18, minimo: 6, color: '#8B4513' },
  { id: 'ron', nombre: 'Ron', unidad: 'shots', stock: 30, minimo: 10, color: '#E8C99B' },
  { id: 'paleta', nombre: 'Paletas lulo-mango', unidad: 'und', stock: 24, minimo: 10, color: '#FFD23F' },
  { id: 'paletaDracula', nombre: 'Paletas Drácula', unidad: 'und', stock: 7, minimo: 8, color: '#C8102E' },
  { id: 'gomitas', nombre: 'Gomitas', unidad: 'porc', stock: 40, minimo: 12, color: '#FF7A1A' },
  { id: 'chamoy', nombre: 'Chamoy', unidad: 'porc', stock: 36, minimo: 10, color: '#B3122B' },
  { id: 'tajin', nombre: 'Tajín', unidad: 'porc', stock: 50, minimo: 10, color: '#FF5E3A' },
  { id: 'leche', nombre: 'Leche condensada', unidad: 'porc', stock: 26, minimo: 10, color: '#FFF6DD' },
  { id: 'crema', nombre: 'Crema batida', unidad: 'porc', stock: 18, minimo: 8, color: '#FFFFFF' }
];