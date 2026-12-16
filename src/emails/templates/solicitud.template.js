export const solicitudTemplate = ({ nombre, solicitudId, fechaSolicitud, usuario, data }) => ({
  from: '"Portal de Solicitudes Grupo LG" <mezclas.rancho@portalrancho.com.mx>',
  subject: `Nueva Solicitud Creada - ${solicitudId}`,
  html: `<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background-color: #4CAF50; color: white; text-align: center; padding: 20px;">
        <h1>Grupo LG</h1>
    </div>
    <div style="background-color: #f9f9f9; border-radius: 5px; padding: 20px; margin-top: 20px;">
        <h2>Nueva Solicitud Creada</h2>
        <p>Estimado(a) ${nombre},</p>
        <p>Le informamos nueva solicitud ha sido creada con éxito. ID de solicitud es: <b>${solicitudId}</b>.</p>

        <h4>Datos de solicitante:</h4>
        <ul>
            <li><strong>Nombre:</strong> ${usuario.nombre}</li>
            <li><strong>Empresa</strong> ${usuario.empresa}</li>
            <li><strong>Rancho:</strong> ${data.rancho || data.ranchoDestino}</li>
        </ul>

        <h4>Detalles de la Solicitud:</h4>
        <ul>
            <li><strong>Fecha de Solicitud:</strong> ${fechaSolicitud}</li>
            <li><strong>Descripción:</strong> ${data.descripcion}</li>
            <li><strong>Folio Receta:</strong> ${data.folio}</li>
        </ul>

        <a href="https://mezclas.portalrancho.com.mx/protected/solicitudes" style="display: inline-block; background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px;">Ver Detalles de la Solicitud</a>

        <p>Si tiene alguna pregunta o necesita más información, por favor contacte a nuestro equipo de soporte.</p>
        <p>Atentamente,<br>El equipo de Grupo LG</p>
    </div>
</body>`
})
