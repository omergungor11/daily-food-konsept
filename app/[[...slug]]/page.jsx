import { notFound } from 'next/navigation';
import { DocumentContent } from '../document';
import { documentMetadata, getDocument, listPages } from '../../lib/documents';

export const dynamicParams = false;

export function generateStaticParams() {
  return listPages().map(slug => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug = [] } = await params;
  const document = getDocument(slug.join('/'));
  if (!document) notFound();
  return documentMetadata(document);
}

export default async function Page({ params }) {
  const { slug = [] } = await params;
  const document = getDocument(slug.join('/'));
  if (!document) notFound();
  return <DocumentContent fragments={document.body} />;
}
