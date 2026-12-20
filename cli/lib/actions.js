const { spawn } = require('node:child_process');

function run(command, args, text) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: [text ? 'pipe' : 'ignore', 'ignore', 'ignore'],
      windowsHide: true,
      timeout: 5000,
    });
    child.on('error', reject);
    child.on('exit', code => code === 0 ? resolve() : reject(new Error('Action failed')));
    if (text) {
      child.stdin.on('error', reject);
      child.stdin.end(text);
    }
  });
}

async function useLink(url, copy) {
  if (!['https:', 'mailto:'].includes(new URL(url).protocol)) throw new Error('Unsupported link');
  if (copy) {
    const text = url.replace(/^mailto:/, '');
    if (process.platform === 'darwin') return run('pbcopy', [], text);
    if (process.platform === 'win32') return run('clip.exe', [], text);
    if (process.env.WAYLAND_DISPLAY) return run('wl-copy', [], text);
    return run('xclip', ['-selection', 'clipboard'], text)
      .catch(() => run('xsel', ['--clipboard', '--input'], text));
  }
  if (process.platform === 'win32') return run('rundll32.exe', ['url.dll,FileProtocolHandler', url]);
  return run(process.platform === 'darwin' ? 'open' : 'xdg-open', [url]);
}

module.exports = { useLink };
