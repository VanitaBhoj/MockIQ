import type { CodeRunResult } from '@/features/interview-arena/types/interview-arena.types';

const javascriptLanguages = new Set(['javascript', 'typescript', 'node.js', 'node', 'js', 'ts']);

export function runBrowserJavaScript(code: string, language: string): Promise<CodeRunResult> {
  if (!javascriptLanguages.has(language.toLowerCase())) {
    return Promise.resolve({
      status: 'unsupported',
      output: 'Code execution is not available for this language until a backend runner is configured.',
    });
  }

  return new Promise((resolve) => {
    const workerSource = `
      const logs = [];
      const originalLog = console.log;
      console.log = (...args) => logs.push(args.map((item) => {
        try { return typeof item === 'string' ? item : JSON.stringify(item); }
        catch { return String(item); }
      }).join(' '));
      try {
        const result = Function(${JSON.stringify(code)})();
        if (result !== undefined) logs.push(String(result));
        postMessage({ status: 'success', output: logs.join('\\n') || 'Program completed with no output.' });
      } catch (error) {
        postMessage({ status: 'error', output: error instanceof Error ? error.message : String(error) });
      } finally {
        console.log = originalLog;
      }
    `;

    const worker = new Worker(URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' })));
    const timeout = window.setTimeout(() => {
      worker.terminate();
      resolve({ status: 'error', output: 'Execution timed out after 3 seconds.' });
    }, 3000);

    worker.onmessage = (event: MessageEvent<CodeRunResult>) => {
      window.clearTimeout(timeout);
      worker.terminate();
      resolve(event.data);
    };

    worker.onerror = (event) => {
      window.clearTimeout(timeout);
      worker.terminate();
      resolve({ status: 'error', output: event.message });
    };
  });
}
