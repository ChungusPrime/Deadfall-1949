const path = require('path');
const { execFileSync } = require('child_process');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const webpack = require('webpack');
const { version } = require('./package.json');

const commitHash = (
    process.env.GITHUB_SHA
    ?? execFileSync('git', ['rev-parse', 'HEAD'], {
        cwd: __dirname,
        encoding: 'utf8',
    }).trim()
).slice(0, 7);

module.exports = {
    mode: 'development',
    devtool: 'source-map',
    optimization: {
        splitChunks: {
            chunks: 'all',
        },
    },
    entry: './src/main.ts',
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: 'ts-loader',
                exclude: /node_modules/,
            },
            {
                test: /\.png$/i,
                type: 'asset/resource',
            },
            {
                test: /\.json$/,
                type: 'asset/resource',
                include: path.resolve(__dirname, 'maps'),
            },
            {
                test: /\.world$/,
                type: 'json',
            },
            {
                test: /\.(wav|mp3|ttf)$/i,
                type: 'asset/resource',
            },
        ],
    },
    resolve: {
        extensions: ['.tsx', '.ts', '.js'],
    },
    plugins: [
        new webpack.ProvidePlugin({
            Phaser: 'phaser',
        }),
        new webpack.DefinePlugin({
            __APP_VERSION__: JSON.stringify(version),
            __COMMIT_HASH__: JSON.stringify(commitHash),
        }),
        new HtmlWebpackPlugin({
            title: 'Deadfall 1949',
            filename: './index.html',
            template: './src/index.ejs',
        }),
    ],
    output: {
        filename: 'bundle.[contenthash].js',
        path: path.resolve(__dirname, 'dist'),
        clean: true,
    },
};
