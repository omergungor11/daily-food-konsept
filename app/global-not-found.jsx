import { DocumentContent, DocumentShell } from './document';
import { documentMetadata, getDocument } from '../lib/documents';

const document = getDocument('404');
export const metadata = documentMetadata(document);

export default function GlobalNotFound() {
  return (
    <DocumentShell document={document}>
      <DocumentContent fragments={document.body} />
    </DocumentShell>
  );
}
