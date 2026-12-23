import paths from './paths';

export default {
    entry: paths.frm + '/client.tsx',
    resolve: {
        extensions: ['.js', '.ts', '.tsx'],
    },
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: 'ts-loader',
                exclude: /node_modules/,
            },
            {
                test: /\.(ico|png|jpg|jpeg|svg)$/,
                type: 'asset/resource',
            },
        ],
    },
    output: {
        path: paths.static,
        filename: 'client.js',
    },
};
