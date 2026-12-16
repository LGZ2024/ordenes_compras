export const cancelacionTemplate = ({ nombre, solicitudId, data, usuario }) => ({
  from: '"Grupo LG" <mezclas.rancho@portalrancho.com.mx>',
  subject: `Solicitud Cancelada - ${solicitudId}`,
  html: `<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background-color: #dc3545; color: white; text-align: center; padding: 20px;">
      <h1>Grupo LG - Solicitud Cancelada</h1>
    </div>
    
    <div style="background-color: #f9f9f9; border-radius: 5px; padding: 20px; margin-top: 20px;">
      <h2>Cancelación de Solicitud</h2>
      
      <div style="background-color: #ffe6e6; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h4 style="margin-top: 0; color: #dc3545;">Detalles de la Solicitud Cancelada:</h4>
        <ul style="list-style: none; padding: 0;">
          <li><strong>ID Solicitud:</strong> ${solicitudId}</li>
          <li><strong>Solicitante:</strong> ${nombre}</li>
          <li><strong>Empresa:</strong> ${usuario?.empresa || 'No especificada'}</li>
          <li><strong>Rancho:</strong> ${usuario?.ranchos || 'No especificado'}</li>
          <li><strong>Fecha de Cancelación:</strong> ${new Date().toLocaleDateString()}</li>
        </ul>
      </div>

      <div style="background-color: #FFFFFF; padding: 15px; border-left: 4px solid #dc3545; margin: 20px 0;">
        <h4 style="margin-top: 0;">Motivo de Cancelación:</h4>
        <p style="margin-bottom: 0;">${data.motivo || 'No se especificó motivo'}</p>
      </div>

      <p style="margin-top: 20px;">Si considera que esto fue un error o necesita realizar una nueva solicitud, por favor:</p>
      
      <div style="text-align: center; margin-top: 20px;">
        <a href="https://mezclas.portalrancho.com.mx/protected/solicitud" 
           style="display: inline-block; background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 10px;">
           Crear Nueva Solicitud
        </a>
      </div>

      <hr style="border: 1px solid #eee; margin: 20px 0;">
      
      <p style="color: #666; font-size: 0.9em;">
        Si tiene alguna pregunta o necesita aclaraciones, no dude en contactar a nuestro equipo de soporte.
      </p>
      
      <p>Atentamente,<br>El equipo de Grupo LG</p>
    </div>
  </body>`
})
