import catalog from './catalogo_bilingue.json';
import interfaces from './interfaces_bilingues.json';
import profile from './autor.json';
export const authorProfile = profile;
export type Lang = 'pt' | 'en';
export type BookKey = keyof typeof catalog.books;
export const books = Object.entries(catalog.books).map(([id, book]) => ({ id: id as BookKey, ...book }));
export const author = catalog.author;
export const ui = interfaces;
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const asset = (path: string) => `${base}/assets/${path}`;
export const home = (lang: Lang) => `${base}/${lang === 'pt' ? 'pt-br' : 'en'}/`;
export const route = (lang: Lang, section: 'books' | 'about' | 'contact') => home(lang) + ({ books: lang === 'pt' ? 'livros/' : 'books/', about: lang === 'pt' ? 'sobre/' : 'about/', contact: lang === 'pt' ? 'contato/' : 'contact/' }[section]);
export const bookRoute = (lang: Lang, book: typeof books[number]) => route(lang, 'books') + book[lang].slug + '/';
export const themeName = (book: typeof books[number]) => book.theme.replace('theme-', '');
export const extra = {
  pt: {
    library: 'Biblioteca do Autor', skip: 'Ir para o conteúdo', previous: 'Obra anterior', next: 'Próxima obra',
    choose: 'Escolha uma obra', worlds: 'Três obras. Diferentes maneiras de descobrir.',
    aboutIntro: profile.pt.paragraphs[0],
    aboutNote: 'Do horror e da fantasia sombria à aventura visual infantil, histórias para serem vividas por dentro.',
    back: 'Voltar à biblioteca', audience: 'Para quem é este livro', topics: 'Temas da obra',
    samplePending: 'As amostras de leitura serão disponibilizadas após seleção e autorização do autor.',
    sampleTitle: 'Uma primeira descoberta', contactIntro: profile.pt.contactIntro,
    contactNote: 'Para conhecer as edições disponíveis, visite as páginas das obras no Clube de Autores.',
    edition: 'Edição em português', rights: 'Francisco Ungaro Neto. Todos os direitos reservados.',
    noPage: 'Esta página ainda não faz parte da história.', missing: 'Página não encontrada',
    introLabel: 'Um autor. Muitos universos.', browse: 'Escolha seu próximo universo', languageEntry: 'Escolha seu idioma',
    story: 'A história', shop: 'No Clube de Autores', shopNote: 'Você será direcionado à loja para consultar os detalhes da edição e concluir a compra.',
    announcement: 'Em destaque: ', catalogIntro: 'Do inquietante ao encantado, encontre a história que desperta sua curiosidade.',
  },
  en: {
    library: "Author's Library", skip: 'Skip to content', previous: 'Previous book', next: 'Next book',
    choose: 'Choose a book', worlds: 'Three books. Different ways to discover.',
    aboutIntro: profile.en.paragraphs[0],
    aboutNote: "From horror and dark fantasy to children's visual adventure: stories to experience from within.",
    back: 'Back to the library', audience: 'Who this book is for', topics: 'Themes of the book',
    samplePending: 'Reading samples will be available after selection and authorization by the author.',
    sampleTitle: 'A first discovery', contactIntro: profile.en.contactIntro,
    contactNote: 'To explore available editions, visit the book pages on Clube de Autores.',
    edition: 'English edition', rights: 'Francisco Ungaro Neto. All rights reserved.',
    noPage: 'This page is not part of the story yet.', missing: 'Page not found',
    introLabel: 'One author. Many worlds.', browse: 'Choose your next world', languageEntry: 'Choose your language',
    story: 'The story', shop: 'On Clube de Autores', shopNote: 'You will be directed to the store to view edition details and complete your purchase.',
    announcement: 'Featured book: ', catalogIntro: 'From unsettling to enchanting, find the story that sparks your curiosity.',
  },
};
