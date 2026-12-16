export const reevaluacionTemplate = ({ nombre, solicitudId, data, usuario }) => ({
  from: '"Grupo LG" <mezclas.rancho@portalrancho.com.mx>',
  subject: `Solicitud en Reevaluación - ${solicitudId}`,
  html: `<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background-color: #FFA500; color: white; text-align: center; padding: 20px;">
      <h1>Grupo LG - Solicitud en Reevaluación</h1>
    </div>
    
    <div style="background-color: #f9f9f9; border-radius: 5px; padding: 20px; margin-top: 20px;">
      <h2>Solicitud Requiere Reevaluación</h2>
      
      <div style="background-color: #FFF3E0; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h4 style="margin-top: 0; color: #E65100;">Detalles de la Solicitud:</h4>
        <ul style="list-style: none; padding: 0;">
          <li><strong>ID Solicitud:</strong> ${solicitudId}</li>
          <li><strong>Solicitante:</strong> ${nombre}</li>
          <li><strong>Empresa:</strong> ${usuario?.empresa || 'No especificada'}</li>
          <li><strong>Rancho:</strong> ${usuario?.ranchos || 'No especificado'}</li>
          <li><strong>Fecha de Reevaluación:</strong> ${new Date().toLocaleDateString()}</li>
        </ul>
      </div>

      <div style="background-color: #FFFFFF; padding: 15px; border-left: 4px solid #FFA500; margin: 20px 0;">
        <h4 style="margin-top: 0;">Observaciones para Reevaluación:</h4>
        <ul style="list-style: none; padding: 0;">
          <li><strong>Motivo:</strong> ${data.motivo || 'No especificado'}</li>
          <li><strong>Comentarios:</strong> ${data.comentarios || 'Sin comentarios adicionales'}</li>
        </ul>
      </div>

      <div style="background-color: #FFFFFF; padding: 15px; border-left: 4px solid #2196F3; margin: 20px 0;">
        <h4 style="margin-top: 0;">Detalles de la Mezcla:</h4>
        <ul style="list-style: none; padding: 0;">
          <li><strong>Folio de Receta:</strong> ${data.folio || 'No especificado'}</li>
          <li><strong>Cantidad:</strong> ${data.cantidad || 'No especificada'}</li>
          <li><strong>Presentación:</strong> ${data.presentacion || 'No especificada'}</li>
          <li><strong>Método de Aplicación:</strong> ${data.metodoAplicacion || 'No especificado'}</li>
        </ul>
      </div>

      <p style="background-color: #fff3cd; padding: 10px; border-radius: 5px; border-left: 4px solid #ffc107;">
        <strong>Acción Requerida:</strong> Por favor, revise los comentarios y realice las correcciones necesarias.
      </p>
      
      <div style="text-align: center; margin-top: 20px;">
        <a href="https://mezclas.portalrancho.com.mx/protected/reevaluacion/${solicitudId}" 
           style="display: inline-block; background-color: #FFA500; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 10px;">
           Revisar Solicitud
        </a>
      </div>

      <hr style="border: 1px solid #eee; margin: 20px 0;">
      
      <p style="color: #666; font-size: 0.9em;">
        Si necesita asistencia adicional, contacte al departamento de soporte.
      </p>
      
      <p>Atentamente,<br>El equipo de Grupo LG</p>
    </div>
  </body>`
})
