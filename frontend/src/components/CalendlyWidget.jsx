// import { InlineWidget } from 'react-calendly';

export default function CalendlyWidget() {
  // TODO: Agregar URL de Calendly cuando esté disponible
  return (
    <div className="my-8 p-6 bg-neutral-100 dark:bg-neutral-800 rounded-lg text-center">
      <p className="text-neutral-600 dark:text-neutral-400 mb-2">
        📅 Sistema de agendamiento en configuración
      </p>
      <p className="text-sm text-neutral-500 dark:text-neutral-500">
        Pronto podrás agendar citas directamente desde aquí
      </p>
    </div>
  );
  
  /* Descomentar cuando tengas tu URL de Calendly
  return (
    <div className="my-8">
      <InlineWidget 
        url="https://calendly.com/tu-usuario/consulta"
        styles={{ height: '650px' }}
        pageSettings={{
          backgroundColor: 'ffffff',
          hideEventTypeDetails: false
        }}
      />
    </div>
  );
  */
}