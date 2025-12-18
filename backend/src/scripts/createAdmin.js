import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/user.model.js';
import readline from 'readline';

// Cargar variables de entorno
dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise(resolve => rl.question(query, resolve));

async function createAdminUser() {
  try {
    // Conectar a MongoDB
    const mongoURI = process.env.MONGODB_URI || process.env.DB_URL;
    await mongoose.connect(mongoURI);
    console.log('\n✅ Conectado a MongoDB\n');

    // Verificar si ya existe un admin
    const existingAdmin = await User.findOne({ rol: 'admin' });
    if (existingAdmin) {
      console.log('⚠️  Ya existe un usuario administrador:');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Nombre: ${existingAdmin.nombre}\n`);
      
      const continuar = await question('¿Deseas crear otro admin de todas formas? (s/n): ');
      if (continuar.toLowerCase() !== 's') {
        console.log('\n❌ Operación cancelada\n');
        process.exit(0);
      }
    }

    console.log('==============================================');
    console.log('   CREAR NUEVO USUARIO ADMINISTRADOR');
    console.log('==============================================\n');

    // Solicitar datos del admin
    const nombre = await question('Nombre completo: ');
    const email = await question('Email: ');
    
    // Verificar que el email no exista
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      console.log('\n❌ Error: Este email ya está registrado\n');
      process.exit(1);
    }
    
    const password = await question('Contraseña (mín. 8 caracteres): ');
    
    if (password.length < 8) {
      console.log('\n❌ Error: La contraseña debe tener al menos 8 caracteres\n');
      process.exit(1);
    }

    // Crear admin
    const admin = new User({
      nombre,
      email,
      password,
      rol: 'admin',
      activo: true
    });

    await admin.save();

    console.log('\n==============================================');
    console.log('✅ USUARIO ADMINISTRADOR CREADO EXITOSAMENTE');
    console.log('==============================================');
    console.log(`Nombre: ${admin.nombre}`);
    console.log(`Email: ${admin.email}`);
    console.log(`ID: ${admin._id}`);
    console.log(`Rol: ${admin.rol}`);
    console.log('==============================================\n');
    console.log('Puedes iniciar sesión en: http://localhost:5173/gestion/login\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error al crear administrador:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Ejecutar
createAdminUser();
