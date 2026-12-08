import { BlogPost } from '../types/database';

export const CORPORATE_BLOG_POSTS: BlogPost[] = [
  {
    id: 'corp-blog-1',
    tenantId: 'corporate-setmio',
    title: 'Automatización de pistas y luces: Cómo reducir un 65% el gasto energético y abrir 24/7',
    titleKey: 'corporateBlog.posts.post1.title',
    excerptKey: 'corporateBlog.posts.post1.summary',
    summaryKey: 'corporateBlog.posts.post1.summary',
    authorKey: 'corporateBlog.posts.post1.author',
    readingTimeKey: 'corporateBlog.posts.post1.readingTime',
    tagsKey: 'corporateBlog.posts.post1.tags',
    slug: 'automatizacion-pistas-domotica-iot-ahorro-energetico',
    summary: 'Guía práctica para instalaciones deportivas: control inteligente de focos LED y cerraduras electrónicas con códigos PIN temporales por reserva.',
    content: `La automatización del control de luces y accesos en las pistas representa una de las mayores palancas de rentabilidad para los clubes de pádel en la actualidad.

El modelo tradicional con recepcionista permanente para encender interruptores manuales y entregar llaves físicas genera costes fijos elevados y un consumo eléctrico descontrolado cuando las pistas quedan encendidas sin jugadores.

### 1. Control automático de luces en pista
Mediante el sistema conectado en el cuadro eléctrico de cada pista:
- **Encendido programado de cortesía:** Los focos LED se activan automáticamente 5 minutos antes del inicio de la reserva.
- **Apagado retardado de seguridad:** Se apagan tras 10 minutos de cortesía tras concluir el partido, permitiendo a los jugadores recoger su material sin quedar a oscuras.
- **Funcionamiento garantizado sin internet:** El sistema guarda el horario en memoria local, asegurando que los focos funcionen incluso si se interrumpe temporalmente la conexión.

### 2. Control de accesos autónomo con cerraduras electrónicas
Las cerraduras electrónicas y teclados exteriores eliminan la necesidad de llaves físicas:
- **Código PIN único por reserva:** Al confirmarse la reserva (desde la web o la app del socio), Setmio genera un código PIN de 4 dígitos terminado en almohadilla (#).
- **Ventana horaria estricta:** El PIN solo abre la puerta de la pista desde 10 minutos antes hasta 10 minutos después del turno contratado.
- **Registro de entradas en tiempo real:** Cada apertura queda guardada en el historial del panel de control de Setmio Pro.

### 3. Resultados operativos reales
Los clubes que han automatizado sus pistas con Setmio registran una reducción media del 65% en su factura de luz y pueden abrir turnos a primera hora o última hora del día sin incrementar personal.`,
    coverImage: '/media/blog-1.jpg',
    author: 'Equipo Setmio',
    category: 'Tecnología y Luces',
    readingTime: 5,
    publishedAt: '2026-10-01T09:00:00Z',
  },
  {
    id: 'corp-blog-2',
    tenantId: 'corporate-setmio',
    title: 'Marca Blanca en Pádel: Por qué los clubes líderes apuestan por su propia App y web nativa',
    titleKey: 'corporateBlog.posts.post2.title',
    excerptKey: 'corporateBlog.posts.post2.summary',
    summaryKey: 'corporateBlog.posts.post2.summary',
    authorKey: 'corporateBlog.posts.post2.author',
    readingTimeKey: 'corporateBlog.posts.post2.readingTime',
    tagsKey: 'corporateBlog.posts.post2.tags',
    slug: 'marca-blanca-padel-app-propia-retencion-socios',
    summary: 'Descubre cómo blindar tu comunidad de jugadores eliminando intermediarios, comisiones por reserva y fugas de tráfico hacia clubes de la competencia.',
    content: `Durante años, muchas instalaciones deportivas dependieron de plataformas intermediarias y marketplaces agregadores para gestionar sus reservas. Sin embargo, los operadores profesionales han comprobado que este modelo debilita su identidad de marca y les hace perder el control directo sobre sus clientes.

### 1. El riesgo de los marketplaces de reservas
Cuando un socio reserva a través de un agregador genérico, la plataforma le muestra ofertas y disponibilidad de pistas de clubes rivales en la misma ciudad. El club paga comisiones recurrentes por clientes que ya eran suyos y pierde el canal de comunicación directo.

### 2. Los beneficios de la Marca Blanca Setmio Pro
Con Setmio, cada club dispone de un ecosistema tecnológico 100% personalizado:
- **Dominio web propio y conexión segura:** Ejemplo: *reservas.tupadelclub.com*.
- **Paleta de colores y logotipo oficial:** La experiencia visual respira los colores corporativos del centro.
- **App instalable en el móvil:** El icono del club directo en la pantalla de inicio del socio, sin pasar por tiendas externas.
- **Sin comisiones por reserva:** El 100% de los ingresos de pistas, clases y torneos van directos a la cuenta bancaria del club.

### 3. Aumento del 40% en la retención de socios
Al unificar reservas, escuela, partidos abiertos Play! y tienda oficial bajo una misma marca del club, la tasa de recurrencia mensual aumenta significativamente.`,
    coverImage: '/media/blog-2.jpg',
    author: 'Equipo Setmio',
    category: 'Gestión de Clubes',
    readingTime: 6,
    publishedAt: '2026-09-24T10:30:00Z',
  },
  {
    id: 'corp-blog-3',
    tenantId: 'corporate-setmio',
    title: 'Estrategias de pricing dinámico y monetización de horas valle para maximizar la ocupación',
    titleKey: 'corporateBlog.posts.post3.title',
    excerptKey: 'corporateBlog.posts.post3.summary',
    summaryKey: 'corporateBlog.posts.post3.summary',
    authorKey: 'corporateBlog.posts.post3.author',
    readingTimeKey: 'corporateBlog.posts.post3.readingTime',
    tagsKey: 'corporateBlog.posts.post3.tags',
    slug: 'pricing-dinamico-monetizacion-horas-valle-padel',
    summary: 'Aprende a balancear la demanda entre mañanas y noches mediante tarifas horarias diferenciadas, bonos monedero con saldo bonificado y partidos abiertos.',
    content: `El mayor desafío operativo de un club de pádel no es llenar las pistas entre las 18:00 y las 22:00, sino rentabilizar las horas de baja demanda de lunes a viernes por la mañana y primeras horas de la tarde.

### 1. Tarifas horarias automáticas (Peak vs. Off-Peak)
El motor de cuadrantes de Setmio permite configurar tarifas diferenciadas por franja:
- **Tarifa Valle (Off-Peak):** Precios atractivos para jubilados, teletrabajadores y estudiantes universitarios que pueden jugar antes de las 17:00.
- **Tarifa Pico (Peak):** Tarifa estándar o prémium en las franjas de máxima ocupación de tarde y fin de semana.

### 2. Bonos monedero con recarga incentivada
El monedero digital interno fideliza la tesorería del club:
- Recarga de 100 € con 10 € de saldo adicional de cortesía válido exclusivamente en horarios valle.
- Cobro dividido instantáneo entre los 4 jugadores, eliminando la incomodidad de cuadrar cambios en efectivo en el mostrador.

### 3. Partidos abiertos Play! para completar cuadrantes
Cuando a una reserva le faltan 1 o 2 jugadores, la función de partido abierto notifica a los jugadores del mismo nivel mediante WhatsApp o aviso en el móvil, logrando que ninguna pista quede vacía por cancelaciones de última hora.`,
    coverImage: '/media/blog-3.jpg',
    author: 'Equipo Setmio',
    category: 'Ocupación y Precios',
    readingTime: 4,
    publishedAt: '2026-09-15T12:00:00Z',
  },
  {
    id: 'corp-blog-4',
    tenantId: 'corporate-setmio',
    title: 'Gestión integral de escuelas y torneos: Cómo eliminar el 80% de la carga administrativa',
    titleKey: 'corporateBlog.posts.post4.title',
    excerptKey: 'corporateBlog.posts.post4.summary',
    summaryKey: 'corporateBlog.posts.post4.summary',
    authorKey: 'corporateBlog.posts.post4.author',
    readingTimeKey: 'corporateBlog.posts.post4.readingTime',
    tagsKey: 'corporateBlog.posts.post4.tags',
    slug: 'gestion-escuelas-torneos-automatizacion-administrativa',
    summary: 'Centraliza grupos por nivel, disponibilidad de monitores, cobro recurrente SEPA y cuadros de torneos federados.',
    content: `La coordinación de una escuela de pádel con más de 100 alumnos y la organización de torneos de fin de semana suelen convertirse en una pesadilla logística si se gestionan con hojas de cálculo y mensajes dispersos de WhatsApp.

### 1. Módulo de Escuela y Academias Docentes
Setmio Pro automatiza el ciclo de vida formativo completo:
- **Filtro de alumnos por nivel y edad:** Grupos homogéneos de 4 alumnos para garantizar un entrenamiento de calidad.
- **Asignación de pistas y profesores:** Cuadrante visual de entrenadores para evitar solapamientos de horario.
- **Remesas bancarias SEPA automáticas:** Cobro de cuotas mensuales a principio de mes con un solo clic.

### 2. Módulo de Competición, Ligas y Torneos
Organizar torneos y ligas con Setmio es ágil y profesional:
- **Inscripción y pago online de parejas:** Cierre automático de inscripciones al alcanzar el cupo máximo.
- **Generación automática de cuadros y cruces:** Cuadros principales, consolación y cruces automáticos.
- **Publicación de resultados en directo:** Los participantes consultan sus horarios de partido y resultados desde su propio teléfono móvil.`,
    coverImage: '/media/blog-4.jpg',
    author: 'Equipo Setmio',
    category: 'Escuelas y Competición',
    readingTime: 5,
    publishedAt: '2026-09-08T15:30:00Z',
  },
];
