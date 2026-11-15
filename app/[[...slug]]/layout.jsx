import { DocumentShell } from '../document';
import { getDocument } from '../../lib/documents';

export default async function RootLayout({ children, params }) {
  const { slug = [] } = await params;
  const document = getDocument(slug.join('/')) ?? getDocument('404');
  return <DocumentShell document={document}>{children}</DocumentShell>;
}
