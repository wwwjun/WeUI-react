import { ApiBlocks, Demo } from "../blocks";
import { PrevNext } from "../shell";
import { componentMeta } from "../registry";
import { docs } from "../content";

export function ComponentPage({ id }: { id: string }) {
  const doc = docs[id];
  const meta = componentMeta[id];

  if (!doc) {
    return (
      <>
        <h1>{meta?.title || id}</h1>
        <p className="doc-lead">该组件的文档尚未编写。</p>
      </>
    );
  }

  return (
    <>
      <h1>{doc.title}</h1>
      <p className="doc-lead">{doc.subtitle}{doc.description ? ` · ${doc.description}` : ""}</p>
      {doc.demos.map((demo) => (
        <Demo key={demo.title} demo={demo} />
      ))}
      <h2>API</h2>
      <ApiBlocks sections={doc.api} />
      <PrevNext currentId={id} />
    </>
  );
}
