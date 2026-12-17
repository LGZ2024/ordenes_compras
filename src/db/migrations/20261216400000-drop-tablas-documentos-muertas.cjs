module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    for (const tabla of ['factura_documentos', 'cotizacion_documentos']) {
      if (await queryInterface.tableExists(tabla)) {
        await sequelize.query(`DROP TABLE \`${tabla}\``)
        console.log(`Backfill: tabla muerta ${tabla} eliminada`)
      }
    }
  },

  async down(queryInterface) {
    // Las tablas no tenian migracion en el repo: no se recrean (eran diseno sin uso).
    return Promise.resolve()
  }
}
