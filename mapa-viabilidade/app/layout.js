export const metadata = { title: 'Mapa de viabilidade' };
const css = `*{box-sizing:border-box}body{margin:0;font:14px system-ui,sans-serif;color:#14202b}
.app{display:grid;grid-template-columns:1fr 380px;height:100vh}@media(max-width:900px){.app{grid-template-columns:1fr;grid-template-rows:55vh 1fr;height:auto}}
#map{height:100%;min-height:360px}.side{padding:14px;overflow:auto;max-height:100vh;border-left:1px solid #dde3e8}
input,button,textarea{font:inherit;padding:7px 10px;border:1px solid #cfd6dc;border-radius:8px;background:#fff}button{cursor:pointer}
.pri{background:#0f766e;color:#fff;border-color:#0f766e}.au{border:1px solid #dde3e8;border-radius:10px;padding:8px 10px;margin:6px 0;cursor:pointer}
.au.on{border-color:#0f766e;box-shadow:0 0 0 1px #0f766e}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
.rw{display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #eef1f4;font-size:13px}.mut{color:#64727f;font-size:12px}
.sr{padding:5px 0;cursor:pointer;border-bottom:1px solid #eef1f4}textarea{width:100%;height:100px;font:11px monospace}`;
export default function Root({ children }) {
  return <html lang="pt-BR"><body><style>{css}</style>{children}</body></html>;
}
