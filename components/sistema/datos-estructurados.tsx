/**
 * schema.org data for agents and search engines. `<` is escaped so no text in the catalog can
 * close the script tag.
 */
export function DatosEstructurados({ datos }: { datos: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }}
    />
  );
}
