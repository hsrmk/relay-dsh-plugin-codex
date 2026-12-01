import { describe, expect, it } from 'vitest';
import { mkdtemp, writeFile, chmod, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Context } from '@deepseek-ai/cordis';
import { LocalSubprocessRuntime } from '@deepseek-ai/dsh-subprocess-local';
import { AntigravityAcpAdapter } from '../src/adapter.js';
import { resolveConfig } from '../src/config.js';

describe('local agy discovery', () => {
  it('discovers the current variant IDs and preserves the last catalog on failure', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-agy-test-'));
    const command = join(dir, 'agy');
    const ctx = new Context();
    const adapter = new AntigravityAcpAdapter(resolveConfig({ command }), new LocalSubprocessRuntime(ctx));
    try {
      await writeFile(command, '#!/bin/sh\nprintf "model-one-low\\tModel One (Low)\\nmodel-two-high\\tModel Two (High)\\n"\n');
      await chmod(command, 0o755);
      expect((await adapter.listModels('antigravity-acp')).map(m => m.id)).toEqual(['model-one', 'model-two', 'server-default']);
      await writeFile(command, '#!/bin/sh\nexit 1\n');
      (adapter as unknown as { catalogUpdated: number }).catalogUpdated = 0;
      expect((await adapter.listModels('antigravity-acp')).map(m => m.id)).toEqual(['model-one', 'model-two', 'server-default']);
      await (adapter as unknown as { refresh?: Promise<void> }).refresh?.catch(() => {});
      await writeFile(command, '#!/bin/sh\nprintf "model-new-high\\tModel New\\n"\n');
      await adapter.listModels('antigravity-acp');
      await (adapter as unknown as { refresh?: Promise<void> }).refresh;
      expect((await adapter.listModels('antigravity-acp')).map(m => m.id)).toEqual(['model-new-high', 'server-default']);
    } finally {
      await adapter.dispose(); await ctx.fiber.dispose(); await rm(dir, { recursive: true, force: true });
    }
  });
});
