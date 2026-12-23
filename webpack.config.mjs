import webpack from 'webpack'
import { fileURLToPath } from 'url'
import path, { dirname } from 'path'
import nodeExternals from 'webpack-node-externals'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const getNodeTarget = () => {
  return 'node24.0'
}

export default ({ mode }) => {
  const isProduction = mode === 'production'
  // Sin carga de .env por modo: los secretos nunca se incrustan en el bundle

  return {
    target: getNodeTarget(mode),
    mode,
    entry: './src/app.mjs',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'bundle.mjs',
      chunkFormat: 'module',
      libraryTarget: 'module',
      clean: true,
      environment: {
        // Solo características compatibles
        arrowFunction: true,
        const: true,
        destructuring: true,
        dynamicImport: true,
        module: true
      }
    },
    // Agregar optimizaciones para producción
    optimization: {
      minimize: isProduction,
      nodeEnv: false,
      moduleIds: 'deterministic',
      splitChunks: {
        chunks: 'all'
      }
    },
    experiments: {
      outputModule: true,
      topLevelAwait: true
    },
    module: {
      rules: [
        {
          test: /\.ejs$/,
          use: 'ejs-loader'
        },
        {
          test: /\.(m?js|mjs)$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: [
                [
                  '@babel/preset-env',
                  {
                    targets: {
                      node: '24'
                    },
                    modules: false
                  }
                ]
              ]
            }
          }
        }
      ]
    },
    resolve: {
      extensions: ['.js', '.mjs', '.ejs'],
      fullySpecified: false
    },
    externals: [
      nodeExternals({
        importType: 'module'
      })
    ],
    // NODE_ENV lo define webpack según mode (sin incrustar secretos del entorno)
    plugins: [
      new webpack.DefinePlugin({
        'process.env.NODE_ENV': JSON.stringify(mode || 'production')
      })
    ]
  }
}
