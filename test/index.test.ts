import { describe, it, expect, beforeEach } from 'vitest';
import { verifyConditions } from '../src/index.js';
import type { PluginContext } from '@vmvarela/semantic-release-shared';

const validConfig = { bucket_repo: 'vmvarela/scoop-bucket', assets: ['my-cli-x86_64-windows.zip'] };
const context: PluginContext = {
  logger: { log: () => {}, error: () => {} },
  nextRelease: { version: '1.0.0' },
  branch: { name: 'main' },
  repositoryUrl: 'https://github.com/vmvarela/my-cli',
  env: {},
  cwd: '/tmp/test',
};

describe('scoop', () => {
  beforeEach(() => { delete process.env.GH_TOKEN; delete process.env.GITHUB_TOKEN; });
  it('requires token', async () => {
    await expect(verifyConditions(validConfig, context)).rejects.toThrow(/GH_TOKEN/);
  });
  it('accepts GH_TOKEN', async () => {
    process.env.GH_TOKEN = 'test';
    await expect(verifyConditions(validConfig, context)).resolves.toBeUndefined();
  });
  it('rejects empty assets', async () => {
    await expect(verifyConditions({ ...validConfig, assets: [] }, context)).rejects.toThrow();
  });
});
