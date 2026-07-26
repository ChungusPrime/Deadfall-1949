const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const webpack = require('webpack');

module.exports = {
    mode: 'development',
    devtool: 'source-map',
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
