import assert from 'node:assert/strict';
import { execFileSync, execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = fileURLToPath(new URL('../../../', import.meta.url));
const integrity = (data) => `sha512-${createHash('sha512').update(data).digest('base64')}`;
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

const releaseTargets = {
  react: {
    packageDir: 'packages/react',
    expectedName: '@ifhover/leaf-ui',
    filename: 'leaf-ui.tgz',
  },
  mobile: {
    packageDir: 'packages/mobile',
    expectedName: '@ifhover/leaf-ui-mobile',
    filename: 'leaf-ui-mobile.tgz',
  },
};

export async function verifyArtifact({ directory, manifest, commit, filename = 'leaf-ui.tgz' }) {
  const metadata = JSON.parse(await readFile(path.join(directory, 'release.json'), 'utf8'));
  assert.deepEqual(
    { name: metadata.name, version: metadata.version, commit: metadata.commit },
    { name: manifest.name, version: manifest.version, commit },
    'The artifact must belong to this exact release commit and version.',
  );
  const tarball = path.join(directory, filename);
  assert.equal(integrity(await readFile(tarball)), metadata.integrity, 'Release tarball changed.');
  const packed = JSON.parse(
    execFileSync('tar', ['-xOf', tarball, 'package/package.json'], { encoding: 'utf8' }),
  );
  assert.deepEqual(packed, { ...manifest, gitHead: commit }, 'Packed package metadata changed.');
  return { ...metadata, tarball };
}

export async function packRelease({
  root = repository,
  packageDir = 'packages/react',
  expectedName = '@ifhover/leaf-ui',
  filename = 'leaf-ui.tgz',
  directory,
} = {}) {
  assert.equal(git(root, 'status', '--porcelain'), '', 'Commit release sources before packing.');
  const commit = git(root, 'rev-parse', 'HEAD');
  const packageRoot = path.join(root, packageDir);
  const resolvedDirectory = directory ?? path.join(packageRoot, '.quality/release');
  const manifest = JSON.parse(await readFile(path.join(packageRoot, 'package.json'), 'utf8'));
  assert.equal(manifest.name, expectedName);
  // Packing never rebuilds: only the quality job's already-checked output is copied.
  for (const hook of ['prepare', 'prepack', 'postpack'])
    assert.ok(
      !manifest.scripts?.[hook],
      `${hook} would modify the checked package during packing.`,
    );
  await mkdir(resolvedDirectory, { recursive: true });
  const staging = await mkdtemp(path.join(resolvedDirectory, 'pack-'));
  try {
    for (const file of manifest.files) {
      assert.ok(!path.isAbsolute(file) && !file.split(/[\\/]/).includes('..'));
      await cp(path.join(packageRoot, file), path.join(staging, file), { recursive: true });
    }
    // npm publish <tarball> preserves this gitHead and does not run prepublishOnly.
    await writeFile(
      path.join(staging, 'package.json'),
      `${JSON.stringify({ ...manifest, gitHead: commit }, null, 2)}\n`,
    );
    const [packed] = JSON.parse(execSync('npm pack --json', { cwd: staging, encoding: 'utf8' }));
    const data = await readFile(path.join(staging, packed.filename));
    await writeFile(path.join(resolvedDirectory, filename), data);
    await writeFile(
      path.join(resolvedDirectory, 'release.json'),
      `${JSON.stringify({ name: manifest.name, version: manifest.version, commit, integrity: integrity(data) }, null, 2)}\n`,
    );
    return await verifyArtifact({ directory: resolvedDirectory, manifest, commit, filename });
  } finally {
    // Only the unique staging directory created above is removed.
    await rm(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const command = process.argv[2];
  assert.ok(['pack', 'verify'].includes(command), 'Use release-artifact.mjs pack|verify.');
  const targetArg = process.argv.find((arg) => arg.startsWith('--target='));
  const targetName = targetArg ? targetArg.slice('--target='.length) : 'react';
  const target = releaseTargets[targetName];
  assert.ok(target, `Unsupported release target: ${targetName}`);
  const targetDirectory = path.join(repository, target.packageDir, '.quality/release');
  const targetManifest = JSON.parse(
    await readFile(path.join(repository, target.packageDir, 'package.json'), 'utf8'),
  );
  const result =
    command === 'pack'
      ? await packRelease({
          root: repository,
          packageDir: target.packageDir,
          expectedName: target.expectedName,
          filename: target.filename,
          directory: targetDirectory,
        })
      : await verifyArtifact({
          directory: targetDirectory,
          manifest: targetManifest,
          commit: git(repository, 'rev-parse', 'HEAD'),
          filename: target.filename,
        });
  console.log(`Verified release artifact: ${result.name}@${result.version} (${result.commit})`);
}
