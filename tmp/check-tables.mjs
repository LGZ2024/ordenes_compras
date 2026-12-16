import seq from '../src/db/db.js'

seq
  .query('SHOW TABLES')
  .then((t) => {
    console.log(
      'Tables:',
      t[0].map((r) =>
        Object.keys(r).includes('Tables_in_ordenes_compra')
          ? Object.values(r)[0]
          : Object.keys(r)[0]
      )
    )
  })
  .catch((e) => console.error('Error:', e.message))
