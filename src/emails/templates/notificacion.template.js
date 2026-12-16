export const notificacionTemplate = ({ nombre, solicitudId, data, usuario }) => ({
  from: '"Grupo LG" <mezclas.rancho@portalrancho.com.mx>',
  subject: `Notificación de No Disponibilidad - ${solicitudId}`,
  html: ` <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
             <div style="background-color: #FF5733; color: white; text-align: center; padding: 20px;">
                 <h1>Grupo LG</h1>
             </div>
             <div style="background-color: #f9f9f9; border-radius: 5px; padding: 20px; margin-top: 20px;">
                 <h2>Notificación de No Disponibilidad de Producto</h2>
                 <p>Estimado(a) ${nombre},</p>
                 <p>Le informamos que el producto que solicitó no está disponible en este momento. A continuación, se detallan los datos de los productos sin existencia:</p>

                 <h4>Solicitud: <b>${solicitudId}</b></h4>

                 <ul>
                    ${
                      Array.isArray(data)
                        ? data
                            .map(
                              (product) => `
                 <li>
                   <strong>Id del Producto:</strong> ${product.id_producto}<br>
                   <strong>Nombre del Producto:</strong> ${product.nombre_producto}<br>
                   <strong>Unidad de Medida:</strong> ${product.unidad_medida}<br>
                   <strong>cantidad:</strong> ${product.cantidad}
                 </li>
               `
                            )
                            .join('')
                        : '<li>No hay productos para mostrar</li>'
                    }
                 </ul>

                 <p>Si desea, podemos ofrecerle alternativas similares o puede optar por omitir los productos. Por favor, háganos saber cómo desea proceder.</p>
                <div style="text-align: center; margin-top: 20px;">
                    <a href="https://mezclas.portalrancho.com.mx//protected/solicitudes" 
                      style="display: inline-block; background-color: #2196F3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                      Ver Solicitud
                    </a>
                </div>
                 <p>Si tiene alguna pregunta o necesita más información, no dude en contactar a nuestro equipo de almacen.</p>
                 <p><strong>Encargado de almacen:</strong> ${usuario?.nombre || 'No especificado'}<br></p>
                 <p><strong>Empresa:</strong> ${usuario?.empresa || 'No especificada'}<br></p>
                 <p><strong>Rancho:</strong> ${usuario?.ranchos || 'No especificado'}<br></p>
                 <p>Atentamente,<br>El equipo de Grupo LG</p>
             </div>
           </body>`
})
