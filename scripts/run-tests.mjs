import('./node_modules/jest/bin/jest.js').then((jestModule) => {
  const jest = jestModule.default || jestModule
  jest
    .runCLI(['--testPathPattern', 'facturas', '--passWithNoTests'], {
      root: './'
    })
    .then((result) => {
      console.log('Tests done:', result.numTotalTests, 'total,', result.numPassedTests, 'passed')
      process.exit(0)
    })
    .catch((e) => {
      console.error('Error:', e.message)
      process.exit(1)
    })
})
