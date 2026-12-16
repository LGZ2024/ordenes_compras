export const usuarioTemplate = ({ token }) => ({
  from: '"Registro Portal Checador" <mezclas.rancho@portalrancho.com.mx>',
  subject: 'Cuenta Creada — Establece tu Contraseña',
  html: `<body style="font-family: Arial, sans-serif;line-height: 1.6;color: #333;max-width: 600px;margin: 0 auto;padding: 20px;">
    <div style="background-color: #4CAF50;color: white;text-align: center;padding: 20px;">
        <h1>Grupo LG</h1>
    </div>
    <div style="background-color: #f9f9f9;border-radius: 5px;padding: 20px;margin-top: 20px;">
        <h2>¡Bienvenido a Grupo LG!</h2>
        <p>Estimado nuevo usuario,</p>
        <p>Nos complace darte la bienvenida a Grupo LG. Tu cuenta ha sido creada exitosamente.</p>
        <p>Para acceder a tu cuenta, utiliza el siguiente enlace para establecer tu contraseña:</p>
        <div style="text-align:center;margin:25px 0">
          <a href="https://mezclas.portalrancho.com.mx/setup-password?token=${token}" style="display:inline-block;background-color:#4CAF50;color:white;padding:14px 28px;text-decoration:none;border-radius:5px;font-size:16px;font-weight:bold;">Establecer Contraseña</a>
        </div>
        <p style="color:#666;font-size:13px;">Este enlace expirará en 24 horas. Si no solicitaste esta cuenta, ignora este mensaje.</p>
        <p>Si tienes alguna pregunta o necesitas ayuda, no dudes en contactar a nuestro equipo de soporte.</p>
        <p>¡Gracias por unirte a nosotros!</p>
        <p>Atentamente,<br>El equipo de Grupo LG</p>
    </div>
</body>`
})
