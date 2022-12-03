import { CleanWebpackPlugin } from 'clean-webpack-plugin'
import CompressionPlugin from 'compression-webpack-plugin'
import path from 'path'
import * as webpack from 'webpack'
import NodeExternals from 'webpack-node-externals'

import { name as library } from './package.json'

export default function configs(): webpack.Configuration[] {
  const isProd = process.env.NODE_ENV === 'production'

  let plugins = [new webpack.ProgressPlugin()]

  if (isProd) {
    plugins = [...plugins, new CleanWebpackPlugin(), new CompressionPlugin()]
  }

  return [
    {
      entry: './src/index.ts',
      externals: [NodeExternals({ allowlist: /^core-js/ })],
      module: {
        rules: [
          {
            exclude: /node_modules/,
            test: /\.([jt]s[x]?)$/,
            use: ['babel-loader'],
          },
        ],
      },
      output: {
        filename: 'index.js',
        library,
        libraryTarget: 'umd',
        path: path.resolve(__dirname, 'dist'),
        globalObject: 'this',
      },
      plugins,
      resolve: {
        extensions: ['.js', '.ts'],
      },
    },
  ]
}
