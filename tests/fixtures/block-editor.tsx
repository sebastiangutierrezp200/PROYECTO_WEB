import { createRoot } from "react-dom/client";
import { useState } from "react";
import { BlockEditor } from "../../components/editor/block-editor";
import { Hero } from "../../components/site/hero";
import { defaultTheme, homeSections } from "../../lib/demo";
import type { Block } from "../../types/cms";
import "../../app/globals.css";
function Fixture() {
  const [blocks, setBlocks] = useState<Block[]>(
    structuredClone([homeSections[0], homeSections[2], homeSections[3]]),
  );
  return (
    <>
      <div className="admin-shell">
        <main
          className="admin-content"
          style={{ width: "100%", maxWidth: 1100 }}
        >
          <h1>Prueba aislada del editor</h1>
          <p>
            Esta vista de prueba modifica estado en memoria; no simula acceso ni
            guardados del CMS.
          </p>
          <BlockEditor
            value={blocks}
            onChange={setBlocks}
            options={{
              media: [
                {
                  id: "video-qa",
                  title: "Video de prueba",
                  mime_type: "video/mp4",
                  url: "/videos/qa.mp4",
                },
              ],
            }}
          />
          <output id="block-data" className="sr-only">
            {JSON.stringify(blocks)}
          </output>
        </main>
      </div>
      <div className="public-site" aria-label="Vista del Hero">
        {blocks
          .filter((b) => b.type.startsWith("hero") && b.enabled)
          .map((b) => (
            <Hero block={b} theme={defaultTheme} key={b.id} />
          ))}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Fixture />);
