import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IconArrowLeft, IconDeviceFloppy } from '@tabler/icons-react';
import SEO from '../../components/SEO';
import api from '../../utils/api';

export default function EditarServicio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingImage, setDeletingImage] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState(null);
  
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    duracionEstimada: '',
    categoria: 'otro',
    imagen: 'default-service.jpg',
    activo: true
  });

  const categorias = [
    { value: 'formateo', label: 'Formateo' },
    { value: 'mantenimiento', label: 'Mantenimiento' },
    { value: 'reparacion', label: 'Reparación' },
    { value: 'instalacion', label: 'Instalación' },
    { value: 'limpieza', label: 'Limpieza' },
    { value: 'otro', label: 'Otro' }
  ];

  useEffect(() => {
    fetchServicio();
  }, [id]);

  const fetchServicio = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/servicios/${id}`, {}, false);
      
      if (response.success) {
        const servicio = response.data;
        setFormData({
          nombre: servicio.nombre || '',
          descripcion: servicio.descripcion || '',
          precio: servicio.precio || '',
          duracionEstimada: servicio.duracionEstimada || '',
          categoria: servicio.categoria || 'otro',
          activo: servicio.activo !== undefined ? servicio.activo : true
        });
        // Guardar URL de imagen actual
        if (servicio.imagenUrl && servicio.imagenUrl !== 'default-service.jpg') {
          setCurrentImageUrl(servicio.imagenUrl);
        }
      } else {
        alert('Servicio no encontrado');
        navigate('/gestion/servicios');
      }
    } catch (error) {
      console.error('Error cargando servicio:', error);
      alert('Error al cargar el servicio');
      navigate('/gestion/servicios');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    // Limpiar error del campo al escribir
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        alert('Por favor selecciona una imagen válida');
        return;
      }
      // Validar tamaño (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen no puede superar los 5MB');
        return;
      }
      setSelectedFile(file);
      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearNewImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    const fileInput = document.getElementById('imageFile');
    if (fileInput) fileInput.value = '';
  };

  const uploadImage = async () => {
    if (!selectedFile) return;
    
    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append('imagen', selectedFile);
      
      // No establecer Content-Type manualmente, el navegador lo hace automáticamente con el boundary
      const response = await api.post(`/servicios/${id}/image`, formData);
      
      if (response.success) {
        setCurrentImageUrl(response.data.imagenUrl);
        setSelectedFile(null);
        setPreviewUrl(null);
        const fileInput = document.getElementById('imageFile');
        if (fileInput) fileInput.value = '';
        alert('Imagen actualizada correctamente');
      }
    } catch (error) {
      console.error('Error subiendo imagen:', error);
      alert('Error al subir la imagen');
    } finally {
      setUploadingImage(false);
    }
  };

  const deleteImage = async () => {
    if (!confirm('¿Estás seguro de eliminar la imagen actual? Se restaurará la imagen por defecto.')) {
      return;
    }

    try {
      setDeletingImage(true);
      const response = await api.delete(`/servicios/${id}/image`);
      
      if (response.success) {
        setCurrentImageUrl(null);
        setFormData({ ...formData, imagen: 'default-service.jpg' });
        alert('Imagen eliminada correctamente');
      }
    } catch (error) {
      console.error('Error eliminando imagen:', error);
      alert('Error al eliminar la imagen');
    } finally {
      setDeletingImage(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    } else if (formData.nombre.length > 100) {
      newErrors.nombre = 'El nombre no puede tener más de 100 caracteres';
    }

    if (!formData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es obligatoria';
    }

    if (!formData.precio) {
      newErrors.precio = 'El precio es obligatorio';
    } else if (formData.precio < 0) {
      newErrors.precio = 'El precio no puede ser negativo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      
      // Convertir precio a número
      const dataToSend = {
        ...formData,
        precio: Number(formData.precio)
      };

      const response = await api.put(`/servicios/${id}`, dataToSend);

      if (response.success) {
        alert('Servicio actualizado correctamente');
        navigate('/gestion/servicios');
      } else {
        alert(response.message || 'Error al actualizar el servicio');
      }
    } catch (error) {
      console.error('Error actualizando servicio:', error);
      alert('Error al actualizar el servicio');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title={`Editar ${formData.nombre} - Panel Admin`}
        description="Editar servicio"
        robots="noindex, nofollow"
      />

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/gestion/servicios')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <IconArrowLeft className="w-6 h-6 text-gray-700 dark:text-gray-300" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Editar Servicio
            </h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              Modifica la información del servicio
            </p>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-6">
          {/* Nombre */}
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nombre del Servicio *
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       ${errors.nombre ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
              placeholder="Ej: Formateo e Instalación de Windows"
              maxLength={100}
            />
            {errors.nombre && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.nombre}</p>
            )}
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {formData.nombre.length}/100 caracteres
            </p>
          </div>

          {/* Descripción */}
          <div>
            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Descripción *
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              rows={4}
              className={`w-full px-4 py-2 border rounded-lg
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       ${errors.descripcion ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
              placeholder="Describe el servicio de manera clara y concisa..."
            />
            {errors.descripcion && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.descripcion}</p>
            )}
          </div>

          {/* Grid de 2 columnas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Precio */}
            <div>
              <label htmlFor="precio" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Precio (CLP) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  id="precio"
                  name="precio"
                  value={formData.precio}
                  onChange={handleChange}
                  min="0"
                  step="1000"
                  className={`w-full pl-8 pr-4 py-2 border rounded-lg
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           ${errors.precio ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                  placeholder="15000"
                />
              </div>
              {errors.precio && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.precio}</p>
              )}
            </div>

            {/* Categoría */}
            <div>
              <label htmlFor="categoria" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Categoría *
              </label>
              <select
                id="categoria"
                name="categoria"
                value={formData.categoria}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categorias.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            {/* Duración Estimada */}
            <div>
              <label htmlFor="duracionEstimada" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Duración Estimada
              </label>
              <input
                type="text"
                id="duracionEstimada"
                name="duracionEstimada"
                value={formData.duracionEstimada}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ej: 2-4 horas"
              />
            </div>

            {/* Gestión de Imagen */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Imagen del Servicio
              </label>
              
              {/* Imagen Actual */}
              {currentImageUrl && !previewUrl && (
                <div className="mb-4 space-y-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Imagen actual:</p>
                  <div className="relative inline-block">
                    <img 
                      src={currentImageUrl} 
                      alt="Imagen actual" 
                      className="h-40 rounded-lg object-cover border-2 border-gray-300 dark:border-gray-600"
                    />
                    <button
                      type="button"
                      onClick={deleteImage}
                      disabled={deletingImage}
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white 
                               rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-50"
                    >
                      {deletingImage ? 'Eliminando...' : 'Eliminar'}
                    </button>
                  </div>
                </div>
              )}
              
              {/* Nueva Imagen - Preview */}
              {previewUrl && (
                <div className="mb-4 space-y-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Nueva imagen:</p>
                  <div className="relative inline-block">
                    <img 
                      src={previewUrl} 
                      alt="Preview" 
                      className="h-40 rounded-lg object-cover border-2 border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={clearNewImage}
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white 
                               rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold"
                    >
                      ×
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                  <button
                    type="button"
                    onClick={uploadImage}
                    disabled={uploadingImage}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
                             disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  >
                    {uploadingImage ? 'Subiendo...' : 'Subir Nueva Imagen'}
                  </button>
                </div>
              )}
              
              {/* Input para seleccionar archivo */}
              {!previewUrl && (
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    id="imageFile"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 dark:text-gray-400
                             file:mr-4 file:py-2 file:px-4
                             file:rounded-lg file:border-0
                             file:text-sm file:font-semibold
                             file:bg-blue-50 file:text-blue-700
                             hover:file:bg-blue-100
                             dark:file:bg-blue-900 dark:file:text-blue-300
                             dark:hover:file:bg-blue-800
                             cursor-pointer"
                  />
                </div>
              )}
              
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Formatos: JPG, PNG, GIF, WebP. Tamaño máximo: 5MB. Se optimizará automáticamente.
              </p>
            </div>
          </div>

          {/* Estado Activo */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="activo"
              name="activo"
              checked={formData.activo}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="activo" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
              Servicio activo (visible en el sitio público)
            </label>
          </div>

          {/* Botones */}
          <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => navigate('/gestion/servicios')}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300
                       hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white 
                       rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <IconDeviceFloppy className="w-5 h-5" />
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
