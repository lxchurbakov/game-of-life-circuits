import path from 'path';

const root = process.cwd();

export default {
    frm: path.join(root, 'frm'),
    static: path.join(root, 'dist/static'),
};
