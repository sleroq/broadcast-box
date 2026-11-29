import { fileURLToPath } from 'node:url';

// @moq/watch 0.6.1 has no decoder factory or terminal-error signal. Patch its
// decoder module only, without changing WebCodecs for the rest of the page.
export function moqDecoder() {
  const helper = fileURLToPath(new URL('../src/fork/moq/videoDecoder.ts', import.meta.url));
  const edits = [
    ['let n = new VideoDecoder({', 'let n = createVideoDecoder({'],
    ['console.error("video decoder error", t), e.close();', 'this.error.set(t), console.error("video decoder error", t), e.close();'],
    ['timestamp = new a(void 0);\n\tframe = new a(void 0);', 'timestamp = new a(void 0);\n\terror = new a(void 0);\n\tframe = new a(void 0);'],
    ['display: new a(void 0),\n\t\tstalled: new a(!1),', 'display: new a(void 0),\n\t\tdecodeError: new a(void 0),\n\t\tstalled: new a(!1),'],
    ['if (!t) {\n\t\t\tthis.#e.buffered.set([]);', 'if (!t) {\n\t\t\tthis.#e.decodeError.set(void 0);\n\t\t\tthis.#e.buffered.set([]);'],
    ['e.proxy(this.#e.timestamp, t.timestamp),', 'e.proxy(this.#e.decodeError, t.error), e.proxy(this.#e.timestamp, t.timestamp),'],
  ];
  return {
    name: 'broadcast-box-moq-decoder',
    enforce: 'pre',
    config: () => ({ optimizeDeps: { exclude: ['@moq/watch'] } }),
    transform(code, id) {
      if (!/\/node_modules\/@moq\/watch\/player-[^/]+\.js$/.test(id.split('?', 1)[0])) return;
      for (const [before, after] of edits) {
        const position = code.indexOf(before);
        if (position === -1 || position !== code.lastIndexOf(before)) {
          this.error('The @moq/watch decoder changed; update the software decoder fallback patch.');
        }
        code = code.slice(0, position) + after + code.slice(position + before.length);
      }
      return `import { createVideoDecoder } from ${JSON.stringify(helper)};\n${code}`;
    },
  };
}
