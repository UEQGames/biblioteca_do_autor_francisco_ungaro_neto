import { books, home, route, bookRoute, base, asset, author, authorProfile, ui, extra, type Lang } from './library';

export const languagePairs = [
  [home('pt'), home('en')],
  ...(['books', 'about', 'contact'] as const).map(kind => [route('pt', kind), route('en', kind)]),
  ...books.map(book => [bookRoute('pt', book), bookRoute('en', book)]),
];
export const entryPath = base + '/';
export const publicPaths = [entryPath, ...languagePairs.flat()];
export function alternates(path: string) {
  const pair = path === entryPath ? languagePairs[0] : languagePairs.find(pair => pair.includes(path));
  if (!pair) return [];
  return [
    { lang:'pt-BR', path:pair[0] }, { lang:'en', path:pair[1] },
    { lang:'x-default', path:path === entryPath || pair === languagePairs[0] ? entryPath : pair[0] },
  ];
}
export function graph({ origin, path, lang, title, description, kind, book }: {
  origin: URL; path:string; lang:Lang; title:string; description:string;
  kind:string; book?:typeof books[number];
}) {
  const absolute = (path:string) => new URL(path,origin).href;
  const root = absolute(entryPath); const url = absolute(path);
  const person = { '@type':'Person', '@id':root+'#author', name:author, url:absolute(route('pt','about')) };
  const website = { '@type':'WebSite', '@id':root+'#website', name:'Francisco Ungaro Neto — Biblioteca do Autor', url:root, inLanguage:['pt-BR','en'], author:{ '@id':person['@id'] } };
  const page:Record<string,unknown> = {
    '@type':kind === 'about' ? 'ProfilePage' : kind === 'contact' ? 'ContactPage' : kind === 'books' ? 'CollectionPage' : 'WebPage',
    '@id':url+'#webpage', url, name:title, description, inLanguage:lang === 'pt' ? 'pt-BR' : 'en',
    isPartOf:{ '@id':website['@id'] }, about:{ '@id':person['@id'] },
  };
  const nodes:Record<string,unknown>[] = [person,website,page];
  if (kind === 'entry') page.inLanguage=['pt-BR','en'];
  if (kind === 'about') { page.mainEntity={ '@id':person['@id'] }; Object.assign(person,{ description:authorProfile[lang].paragraphs[0] }); }
  if (book) {
    const edition=book[lang];
    const entity = { '@type':'Book', '@id':url+'#book', url, name:edition.title, author:{ '@id':person['@id'] }, inLanguage:lang === 'pt' ? 'pt-BR' : 'en', description:edition.short, genre:edition.genre, image:absolute(asset(`covers/${edition.cover}`)), sameAs:edition.buy, mainEntityOfPage:{ '@id':page['@id'] } };
    page.mainEntity={ '@id':entity['@id'] }; nodes.push(entity);
  }
  if (!['entry','home'].includes(kind)) {
    const crumbs = [{ name:ui[lang].home, item:absolute(home(lang)) }];
    if (book) crumbs.push({ name:ui[lang].books, item:absolute(route(lang,'books')) });
    crumbs.push({ name:book ? book[lang].title : ui[lang][kind as 'books'|'about'|'contact'], item:url });
    const breadcrumb={ '@type':'BreadcrumbList', '@id':url+'#breadcrumb', itemListElement:crumbs.map((crumb,i)=>({ '@type':'ListItem', position:i+1, ...crumb })) };
    nodes.push(breadcrumb); page.breadcrumb={ '@id':breadcrumb['@id'] };
  }
  return { '@context':'https://schema.org', '@graph':nodes };
}
export const socialPath = (lang:Lang, book?:typeof books[number]) => asset(`social/${book ? `${book.id}-${lang}` : `library-${lang}`}.jpg`);
export const metadata = (lang:Lang,kind:string,book?:typeof books[number]) => ({
  title: book ? `${book[lang].title} | ${author}` : `${kind==='home' ? extra[lang].library : ui[lang][kind as 'books'|'about'|'contact']} | ${author}`,
  description: book ? book[lang].short : kind==='about' ? authorProfile[lang].paragraphs[0].split('. ')[0]+'.' : kind==='contact' ? extra[lang].contactIntro : kind==='home' ? extra[lang].aboutNote : extra[lang].catalogIntro,
});
