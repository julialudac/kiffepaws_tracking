"use client"

import { Upload } from '@/entities/entitites';
import { getDocumentUrl } from '@/utils';
import { RemoveCommand } from './CommandButtons';
import { removeDocumentById } from '@/actions';

export function DocumentIcon({ document }: { document: Upload }) {
  return (
    <div className="flex items-center gap-2">
      <a href={getDocumentUrl(document)} target="_blank" rel="noreferrer noopener">
        <span aria-hidden="true" style={{ display: 'inline-block', width: 24, height: 24, marginRight: 8 }}>
          📄
        </span>
        <span>{document.title}</span>
      </a>
      <RemoveCommand
        title="Supprimer le document"
        description="Êtes-vous sûr de vouloir supprimer ce document ? Le document restera stocké sur le serveur mais ne sera plus associé à ce client."
        onConfirm={() => removeDocumentById(document.id)}
      />
    </div>
  );
}
