# @vmvarela/semantic-release-scoop

Update Scoop bucket manifests during semantic-release.

## Install

```bash
npm install --save-dev @vmvarela/semantic-release-scoop
```

## Usage

```yaml
plugins:
  - '@vmvarela/semantic-release-scoop':
      bucket_repo: "vmvarela/scoop-bucket"
      assets:
        - my-cli-x86_64-windows.zip
```

## Config

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `bucket_repo` | `string` | yes | GitHub repo of the Scoop bucket (`owner/repo`) |
| `assets` | `string[]` | yes | Asset filenames to include in the manifest |

## Secrets

- `GH_TOKEN` — fine-grained PAT with `contents:write` on the bucket repo

## Requirements

- `semantic-release` ^24
- Node >= 24
