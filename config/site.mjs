// Production defaults; configure-pages can override these for a custom domain.
export const site = process.env.SITE_URL || 'https://ueqgames.github.io';
export const base = (process.env.BASE_PATH ?? '/biblioteca_do_autor_francisco_ungaro_neto').replace(/\/$/, '');
if (!/^https?:$/.test(new URL(site).protocol) || new URL(site).pathname !== '/') throw new Error('SITE_URL deve conter somente a origem HTTP(S).');
if (base && (!base.startsWith('/') || /[?#]|\/\//.test(base))) throw new Error('BASE_PATH inválido.');
