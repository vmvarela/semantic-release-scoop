import { ScoopConfigSchema, github } from '@vmvarela/semantic-release-shared';
import type { ScoopConfig, PluginContext, PrepareResult } from '@vmvarela/semantic-release-shared';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

export async function verifyConditions(config: unknown, context: PluginContext): Promise<void> {
  const parsed = ScoopConfigSchema.parse(config);
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) throw new Error('[scoop] GH_TOKEN or GITHUB_TOKEN required');
  context.logger.log('[scoop] Config valid, token found');
}

export async function publish(config: unknown, context: PluginContext): Promise<PrepareResult> {
  const { bucket_repo, assets } = config as ScoopConfig;
  const version = context.nextRelease.version;
  const repoUrl = context.repositoryUrl.replace(/\.git$/, '');
  const repoName = repoUrl.split('/').pop();
  const artifacts: PrepareResult['artifacts'] = [];

  for (const asset of assets) {
    const assetPath = path.resolve(context.cwd, 'dist', asset);
    const content = await readFile(assetPath);
    const hash = createHash('sha256').update(content).digest('hex');

    // Build manifest JSON
    const manifest = {
      version,
      description: `${repoName} - CLI tool`,
      homepage: repoUrl,
      license: 'MIT',
      notes: '',
      architecture: {
        '64bit': {
          url: `${repoUrl}/releases/download/v${version}/${asset}`,
          hash,
        },
      },
      bin: [repoName],
      checkver: { github: `vmvarela/${repoName}` },
      autoupdate: {
        architecture: { '64bit': { url: `${repoUrl}/releases/download/v$version/${asset}` } },
      },
    };

    const manifestPath = `bucket/${repoName}.json`;
    const repo = bucket_repo;
    
    const existing = await github.getFileContent(repo, manifestPath);
    const sha = existing?.sha;
    await github.putFileContent(
      repo,
      manifestPath,
      JSON.stringify(manifest, null, 2) + '\n',
      `chore: update ${repoName} to v${version}`,
      sha,
    );

    artifacts.push({ path: manifestPath, name: `${repoName}.json`, type: 'package' });
    context.logger.log(`[scoop] Updated ${manifestPath} in ${repo}`);
  }

  return { artifacts, version };
}
