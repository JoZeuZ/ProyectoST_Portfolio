import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function ServiceCard({ id, title, price, description, imageUrl }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const defaultImage = "https://placehold.co/400x300/3B82F6/FFFFFF/png?text=Servicio";
  const displayImage = imageUrl && imageUrl !== 'default-service.jpg' 
    ? imageUrl 
    : defaultImage;

  return (
    <div className="card group hover:shadow-xl transform transition-all duration-300 hover:-translate-y-1 w-full max-w-sm mx-auto flex flex-col h-full overflow-hidden">
      {/* Imagen del servicio */}
      <div className="relative h-48 overflow-hidden bg-neutral-200 dark:bg-neutral-700">
        <img 
          src={displayImage}
          alt={title}
          className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-110 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            e.target.src = defaultImage;
            setImageLoaded(true);
          }}
        />
        {/* Loading skeleton */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-neutral-300 dark:bg-neutral-600 animate-pulse"></div>
        )}
        {/* Badge de disponibilidad */}
        <div className="absolute top-3 right-3 bg-accent text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
          Disponible
        </div>
      </div>

      {/* Contenido de la card */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white mb-2 font-serif line-clamp-2">
          {title}
        </h3>
        <div className="h-1 w-12 bg-primary rounded mb-3"></div>
        
        <p className="text-accent text-xl sm:text-2xl font-bold mb-3">{price}</p>
        <p className="text-neutral-600 dark:text-neutral-300 text-sm sm:text-base mb-auto line-clamp-3">
          {description}
        </p>
        
        <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-700 transition-opacity duration-300 opacity-70 sm:opacity-0 group-hover:opacity-100">
          <div className="flex flex-col sm:flex-row gap-2">
            <Link to={`/servicios/${id}`} className="btn-primary w-full sm:w-1/2 text-center">
              Ver detalles
            </Link>
            <Link to="/#contacto" className="btn-accent w-full sm:w-1/2 text-center">
              Solicitar
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}