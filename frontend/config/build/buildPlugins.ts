import HTMLWebpackPlugin from 'html-webpack-plugin';
import CopyPlugin from 'copy-webpack-plugin';
import webpack from 'webpack';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import { BuildOptions } from './types/config';

export function buildPlugins({ paths, apiUrl }: BuildOptions): webpack.WebpackPluginInstance[] {
    return [
        new HTMLWebpackPlugin({
            template: paths.html,
        }),
        // Статика из public/ (favicon и т.п.); index.html — шаблон, его не копируем
        new CopyPlugin({
            patterns: [
                {
                    from: paths.public,
                    to: '.',
                    globOptions: { ignore: ['**/index.html'] },
                },
            ],
        }),
        new webpack.ProgressPlugin(),
        new MiniCssExtractPlugin({
            filename: 'css/[name].[contenthash:8].css',
            chunkFilename: 'css/[name].[contenthash:8].css',
        }),
        new webpack.DefinePlugin({
            __API_URL__: JSON.stringify(apiUrl),
        }),
    ];
}
