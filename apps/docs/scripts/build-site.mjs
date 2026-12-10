import { spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = fileURLToPath(new URL('../../../', import.meta.url));

const ALLOWED_BUILD_COMMANDS = {
  desktop: 'pnpm --filter @leaf-ui/docs build',
  mobile: 'pnpm --filter @leaf-ui/docs-mobile build',
};

/**
 * 规范化文档站根路径（确保以 / 开头并以 / 结尾）。
 */
export function normalizeBase(raw = '/leaf-ui/') {
  const trimmed = String(raw).trim();
  const base = !trimmed || trimmed === '/' ? '/' : `/${trimmed.replace(/^\/+|\/+$/g, '')}/`;
  if (!/^\/(?:[\w.-]+\/)*$/.test(base)) {
    throw new Error(`非法的文档站 base 路径: ${raw}`);
  }
  return base;
}

/**
 * 基于桌面端根路径推导同域移动端文档路径。
 */
export function mobileBase(base) {
  const normalized = normalizeBase(base);
  return `${normalized}mobile/`;
}

async function runBuild(commandKey, env) {
  const command = ALLOWED_BUILD_COMMANDS[commandKey];
  if (!command) {
    throw new Error(`不支持的构建命令键: ${commandKey}`);
  }
  const args = command.split(' ').slice(1);
  const isWindows = process.platform === 'win32';
  await new Promise((resolve, reject) => {
    const child = spawn(
      isWindows ? (process.env.ComSpec ?? 'cmd.exe') : 'pnpm',
      isWindows ? ['/d', '/s', '/c', command] : args,
      {
        cwd: repository,
        env: { ...process.env, ...env },
        stdio: 'inherit',
        // Windows 上只传入固定白名单字面量命令，不拼接任意用户输入
        shell: false,
        windowsHide: true,
      },
    );
    child.on('error', reject);
    child.on('exit', (code) =>
      code === 0 ? resolve() : reject(new Error(`${command} 执行失败，退出码 ${code}`)),
    );
  });
}

async function cleanupStaging(staging, buildError) {
  try {
    await rm(staging, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch (error) {
    if (buildError) {
      console.error(`临时构建目录清理失败: ${error.message}`);
    } else {
      throw error;
    }
  }
}

/**
 * 合并构建 PC 端（/）与移动端（/mobile/）同域静态站点到 apps/docs/site_build/。
 */
export async function buildSite() {
  const base = normalizeBase(process.env.LEAF_DOCS_BASE || '/leaf-ui/');
  const mBase = mobileBase(base);
  const sourceCommit = process.env.LEAF_DOCS_SOURCE_COMMIT || '';
  const output = path.join(repository, 'apps/docs/site_build');
  const staging = await mkdtemp(path.join(tmpdir(), 'leaf-ui-site-'));
  let buildError;

  try {
    console.log(`构建 PC 端文档（base=${base}，移动端入口=${mBase}）...`);
    await runBuild('desktop', {
      LEAF_DOCS_BASE: base,
      LEAF_MOBILE_DOCS_URL: mBase,
      LEAF_DOCS_SOURCE_COMMIT: sourceCommit,
    });

    console.log(`构建移动端文档（base=${mBase}，桌面端入口=${base}）...`);
    await runBuild('mobile', {
      LEAF_MOBILE_DOCS_BASE: mBase,
      LEAF_PC_DOCS_URL: base,
      LEAF_DOCS_SOURCE_COMMIT: sourceCommit,
    });

    const site = path.join(staging, 'site');
    await mkdir(site, { recursive: true });
    await cp(path.join(repository, 'apps/docs/doc_build'), site, { recursive: true });
    await cp(path.join(repository, 'apps/docs-mobile/doc_build'), path.join(site, 'mobile'), {
      recursive: true,
    });
    await writeFile(path.join(site, '.nojekyll'), '');

    await rm(output, { recursive: true, force: true });
    await cp(site, output, { recursive: true });
    console.log(`合并站点构建完成: ${output}`);
    return { base, mobileBase: mBase, output };
  } catch (error) {
    buildError = error;
    throw error;
  } finally {
    await cleanupStaging(staging, buildError);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildSite();
}
