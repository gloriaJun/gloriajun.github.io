const path = require('node:path');

const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const webpack = require('webpack');
const nodeExternals = require('webpack-node-externals');

const root = path.resolve(__dirname, '..');

const output = { path: path.join(root, 'dist'), filename: '[name].bundle.js' };

const common = {
  mode: 'development',
  context: root,
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        exclude: /node_modules/,
        use: ({ resource }) => ({
          loader: 'swc-loader',
          options: {
            jsc: {
              parser: { syntax: 'typescript', tsx: resource.endsWith('.tsx') },
              target: 'es2022',
            },
          },
        }),
      },
    ],
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx'],
    tsconfig: path.join(root, 'tsconfig.json'),
  },
};

module.exports = [
  {
    ...common,
    name: 'server',
    target: 'node',
    entry: { 'server/index': './src/server/index.ts' },
    output,
    externals: [nodeExternals()],
    plugins: [
      new webpack.HotModuleReplacementPlugin(),
      new CopyWebpackPlugin({ patterns: [{ from: 'src/views', to: 'views' }] }),
      new CleanWebpackPlugin({
        cleanOnceBeforeBuildPatterns: ['server/**/*', 'common/**/*'],
      }),
    ],
  },
  {
    ...common,
    name: 'client',
    entry: { 'public/js/index': './src/public/js/index.ts' },
    output: { ...output, publicPath: 'public' },
    plugins: [
      new webpack.HotModuleReplacementPlugin(),
      new CleanWebpackPlugin({
        cleanOnceBeforeBuildPatterns: ['public/**/*', 'common/**/*'],
      }),
    ],
  },
];
