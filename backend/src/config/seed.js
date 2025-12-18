import User from '../models/user.model.js';
import Servicio from '../models/servicio.model.js';
import Solicitud from '../models/solicitud.model.js';

/**
 * Verificar si la base de datos está vacía
 */
export const isDatabaseEmpty = async () => {
  try {
    const userCount = await User.countDocuments();
    const servicioCount = await Servicio.countDocuments();
    const solicitudCount = await Solicitud.countDocuments();
    
    return userCount === 0 && servicioCount === 0 && solicitudCount === 0;
  } catch (error) {
    console.error('Error verificando estado de la base de datos:', error);
    return false;
  }
};

/**
 * Datos de prueba para usuarios
 */
const seedUsers = [
  {
    email: 'admin@example.com',
    password: 'Admin123!',
    nombre: 'Administrador',
    rol: 'admin',
    activo: true
  },
  {
    email: 'jose@st-tech.cl',
    password: 'Jose123!',
    nombre: 'José',
    rol: 'admin',
    activo: true
  }
];

/**
 * Datos de prueba para servicios
 */
const seedServicios = [
  {
    nombre: 'Formateo e Instalación de Windows',
    descripcion: 'Formateo completo de tu equipo con instalación limpia de Windows 10 u 11. Incluye instalación de drivers, programas básicos y optimización del sistema.',
    precio: 15000,
    categoria: 'formateo',
    duracionEstimada: '2-4 horas',
    activo: true,
    imagenUrl: 'default-service.jpg'
  },
  {
    nombre: 'Mantenimiento Preventivo de PC',
    descripcion: 'Limpieza física y digital de tu computador. Incluye limpieza de hardware, optimización de software y revisión general del sistema.',
    precio: 12000,
    categoria: 'mantenimiento',
    duracionEstimada: '1-2 horas',
    activo: true,
    imagenUrl: 'default-service.jpg'
  },
  {
    nombre: 'Reparación de Hardware',
    descripcion: 'Diagnóstico y reparación de problemas de hardware. Cambio de componentes, actualización de RAM, instalación de SSD y más.',
    precio: 10000,
    categoria: 'reparacion',
    duracionEstimada: 'Variable según reparación',
    activo: true,
    imagenUrl: 'default-service.jpg'
  },
  {
    nombre: 'Instalación de Programas y Configuración',
    descripcion: 'Instalación y configuración de software específico según tus necesidades. Programas de diseño, edición, desarrollo, gaming y más.',
    precio: 8000,
    categoria: 'instalacion',
    duracionEstimada: '1-2 horas',
    activo: true,
    imagenUrl: 'default-service.jpg'
  },
  {
    nombre: 'Limpieza Profunda de Computador',
    descripcion: 'Limpieza exhaustiva de componentes internos y externos. Renovación de pasta térmica, limpieza de ventiladores y optimización térmica.',
    precio: 9000,
    categoria: 'limpieza',
    duracionEstimada: '1-2 horas',
    activo: true,
    imagenUrl: 'default-service.jpg'
  }
];

/**
 * Función principal de seed
 */
export const seedDatabase = async () => {
  try {
    console.log('🌱 Iniciando seed de base de datos...\n');
    
    // Verificar si ya hay datos
    const isEmpty = await isDatabaseEmpty();
    
    if (!isEmpty) {
      console.log('ℹ️  La base de datos ya contiene datos. No se ejecutará el seed.');
      console.log('💡 Si deseas reiniciar los datos, elimina las colecciones manualmente.\n');
      return {
        success: false,
        message: 'Database already has data'
      };
    }
    
    console.log('✓ Base de datos vacía. Procediendo con el seed...\n');
    
    // 1. Crear usuarios
    console.log('👤 Creando usuarios...');
    const createdUsers = await User.create(seedUsers);
    console.log(`✓ ${createdUsers.length} usuarios creados\n`);
    
    // 2. Crear servicios
    console.log('🛠️  Creando servicios...');
    const createdServicios = await Servicio.create(seedServicios);
    console.log(`✓ ${createdServicios.length} servicios creados\n`);
    
    // 3. Crear solicitudes con referencias a servicios creados
    console.log('📝 Creando solicitudes...');
    const solicitudesConReferencias = [
      {
        nombreCliente: 'María González',
        email: 'maria.gonzalez@email.com',
        telefono: '+56912345678',
        tipoEquipo: 'laptop',
        detalleProblema: 'El computador está muy lento y tiene varios virus. Se queda congelado frecuentemente.',
        servicio: createdServicios[0]._id, // Formateo
        estado: 'pendiente'
      },
      {
        nombreCliente: 'Carlos Rojas',
        email: 'carlos.rojas@empresa.cl',
        telefono: '+56987654321',
        tipoEquipo: 'desktop',
        detalleProblema: 'Necesito mantenimiento para 3 computadores de oficina. Tienen mucho polvo acumulado.',
        servicio: createdServicios[1]._id, // Mantenimiento
        estado: 'en_revisión',
        presupuesto: 36000,
        notas: 'Cliente solicita visita a domicilio'
      },
      {
        nombreCliente: 'Ana Muñoz',
        email: 'ana.munoz@gmail.com',
        telefono: '+56923456789',
        tipoEquipo: 'laptop',
        detalleProblema: 'El notebook no enciende. Creo que es problema de la fuente de poder o batería.',
        servicio: createdServicios[2]._id, // Reparación
        estado: 'completado',
        presupuesto: 25000,
        notas: 'Reparación completada. Era la fuente de poder. Notebook funcionando correctamente.',
        fechaCita: new Date('2024-12-15T10:00:00')
      },
      {
        nombreCliente: 'Pedro Sánchez',
        email: 'pedro.sanchez@hotmail.com',
        telefono: '+56945678912',
        tipoEquipo: 'desktop',
        detalleProblema: 'Necesito instalar programas de diseño gráfico: Photoshop, Illustrator y CorelDRAW.',
        servicio: createdServicios[3]._id, // Instalación
        estado: 'en_reparación'
      }
    ];
    
    const createdSolicitudes = await Solicitud.create(solicitudesConReferencias);
    console.log(`✓ ${createdSolicitudes.length} solicitudes creadas\n`);
    
    // Resumen
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ SEED COMPLETADO EXITOSAMENTE');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('📊 Resumen:');
    console.log(`   • Usuarios:    ${createdUsers.length}`);
    console.log(`   • Servicios:   ${createdServicios.length}`);
    console.log(`   • Solicitudes: ${createdSolicitudes.length}\n`);
    
    console.log('🔐 Credenciales de acceso:');
    console.log('   Email:    admin@example.com');
    console.log('   Password: Admin123!\n');
    console.log('   Email:    jose@st-tech.cl');
    console.log('   Password: Jose123!\n');
    
    console.log('🌐 Accede al panel en: http://localhost:5173/gestion/login\n');
    
    return {
      success: true,
      data: {
        users: createdUsers.length,
        servicios: createdServicios.length,
        solicitudes: createdSolicitudes.length
      }
    };
    
  } catch (error) {
    console.error('❌ Error durante el seed:', error);
    throw error;
  }
};

/**
 * Limpiar toda la base de datos (usar con precaución)
 */
export const clearDatabase = async () => {
  try {
    console.log('🗑️  Limpiando base de datos...\n');
    
    await User.deleteMany({});
    console.log('✓ Usuarios eliminados');
    
    await Servicio.deleteMany({});
    console.log('✓ Servicios eliminados');
    
    await Solicitud.deleteMany({});
    console.log('✓ Solicitudes eliminadas\n');
    
    console.log('✅ Base de datos limpiada completamente\n');
    
    return { success: true };
  } catch (error) {
    console.error('❌ Error limpiando base de datos:', error);
    throw error;
  }
};
