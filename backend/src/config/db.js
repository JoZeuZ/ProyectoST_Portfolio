import mongoose from 'mongoose'

const connectDB = async () => {
  try {
    // Usar MONGODB_URI o DB_URL para compatibilidad
    const mongoURI = process.env.MONGODB_URI || process.env.DB_URL;
    
    if (!mongoURI) {
      throw new Error('MONGODB_URI no está definida en las variables de entorno');
    }
    
    await mongoose.connect(mongoURI);
    
    console.log('✅ MongoDB conectado exitosamente');
    console.log(`📊 Base de datos: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('❌ Error de conexión a MongoDB:', error.message);
    process.exit(1);
  }
}

export default connectDB