import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { seedDatabase, clearDatabase } from '../config/seed.js';

// Cargar variables de entorno
dotenv.config();

/**
 * Script para ejecutar el seed de la base de datos
 * 
 * Uso:
 *   npm run seed         - Crear datos de prueba (solo si BD está vacía)
 *   npm run seed:force   - Limpiar BD y crear datos de prueba
 *   npm run seed:clear   - Limpiar toda la base de datos
 */

const DB_URL = process.env.MONGODB_URI || process.env.DB_URL || 'mongodb://localhost:27017/st-portafolio';

async function connectDB() {
  try {
    await mongoose.connect(DB_URL);
    console.log('✓ Conectado a MongoDB\n');
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    process.exit(1);
  }
}

async function disconnectDB() {
  try {
    await mongoose.disconnect();
    console.log('✓ Desconectado de MongoDB');
  } catch (error) {
    console.error('❌ Error desconectando:', error.message);
  }
}

async function main() {
  const command = process.argv[2] || 'seed';
  
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🌱 SEED DATABASE SCRIPT');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  await connectDB();
  
  try {
    switch (command) {
      case 'clear':
        console.log('⚠️  MODO: Limpiar base de datos\n');
        await clearDatabase();
        break;
        
      case 'force':
        console.log('⚠️  MODO: Limpiar y crear datos de prueba\n');
        await clearDatabase();
        await seedDatabase();
        break;
        
      default:
        console.log('ℹ️  MODO: Crear datos de prueba (solo si BD vacía)\n');
        await seedDatabase();
    }
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
  } catch (error) {
    console.error('\n❌ Error ejecutando el script:', error.message);
    process.exit(1);
  } finally {
    await disconnectDB();
    process.exit(0);
  }
}

main();
