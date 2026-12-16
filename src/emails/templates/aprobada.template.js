export const aprobadaTemplate = ({ nombre, solicitudId, data, usuario }) => ({
  from: '"Grupo LG" <mezclas.rancho@portalrancho.com.mx>',
  subject: `Solicitud Aprobada - ${solicitudId}`,
  html: `<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background-color: #28a745; color: white; text-align: center; padding: 20px;">
      <h1>Grupo LG - Solicitud Aprobada</h1>
    </div>
    
    <div style="background-color: #f9f9f9; border-radius: 5px; padding: 20px; margin-top: 20px;">
      <h2>¡Su Solicitud ha sido Aprobada!</h2>
      
      <div style="background-color: #e8f5e9; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h4 style="margin-top: 0; color: #28a745;">Detalles de la Solicitud:</h4>
        <ul style="list-style: none; padding: 0;">
          <li><strong>ID Solicitud:</strong> ${solicitudId}</li>
          <li><strong>Solicitante:</strong> ${nombre}</li>
          <li><strong>Empresa:</strong> ${usuario?.empresa || 'No especificada'}</li>
          <li><strong>Rancho:</strong> ${usuario?.ranchos || 'No especificado'}</li>
          <li><strong>Fecha de Aprobación:</strong> ${new Date().toLocaleDateString()}</li>
        </ul>
      </div>

      <div style="background-color: #FFFFFF; padding: 15px; border-left: 4px solid #28a745; margin: 20px 0;">
        <h4 style="margin-top: 0;">Información Importante:</h4>
        <ul style="list-style: none; padding: 0;">
          <li><strong>Folio:</strong> ${data.folio || 'No especificado'}</li>
          <li><strong>Cantidad:</strong> ${data.cantidad || 'No especificada'}</li>
          <li><strong>Presentación:</strong> ${data.presentacion || 'No especificada'}</li>
          <li><strong>Método de Aplicación:</strong> ${data.metodoAplicacion || 'No especificado'}</li>
        </ul>
      </div>

      <p style="background-color: #fff3cd; padding: 10px; border-radius: 5px; border-left: 4px solid #ffc107;">
        <strong>Nota:</strong> La mezcla estará lista para su aprobacion en el almacén asignado.
      </p>

      <hr style="border: 1px solid #eee; margin: 20px 0;">
      
      <p style="color: #666; font-size: 0.9em;">
        Si tiene alguna pregunta o necesita aclaraciones, no dude en contactar a nuestro equipo de soporte.
      </p>
      
      <p>Atentamente,<br>El equipo de Grupo LG</p>
    </div>
  </body>`
})
