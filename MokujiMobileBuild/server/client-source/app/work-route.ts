// Keep reader links portable (including Unicode source IDs) while giving a
// simulated workspace the same neutral address after refresh or sharing.
export function workspaceFragment(id: string) {
  const bytes = new TextEncoder().encode(id);
  const binary = Array.from(bytes, byte => String.fromCharCode(byte)).join('');
  return '#/work/' + btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function workspaceBookId(token: string) {
  if (!/^[a-zA-Z0-9_-]{1,4096}$/.test(token)) return '';
  try {
    const raw = atob(token.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(raw, character => character.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch { return ''; }
}

export function syncReaderAddress(id: string, immersive: boolean) {
  if (!id || !/^#\/(?:work|body)\//.test(location.hash)) return;
  const hash = immersive ? workspaceFragment(id) : '#/body/' + encodeURIComponent(id);
  if (hash !== location.hash) history.replaceState(history.state, '', hash);
}

function productFaviconSvg(product?: string): string {
  const palette: Record<string, [string, string, string]> = {
    antigravity: ['#181c26', '#344c82', 'A'],
    vscode: ['#007acc', '#005a9e', 'V'],
    codex: ['#10a37f', '#0d7a5f', 'C'],
    claude: ['#d97757', '#b85637', 'C'],
    workbuddy: ['#2563eb', '#1d4ed8', 'W'],
    doubao: ['#38bdf8', '#3b82f6', '豆'],
    feishu: ['#1456f0', '#00b6ff', '飞'],
    notes: ['#f5b818', '#d9910e', '记'],
  };
  const entry = product && palette[product];
  if (!entry) return '/workspace.svg';
  const [c1, c2, ch] = entry;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#g)"/><text x="32" y="42" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="30" font-weight="700">${ch}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

export function setTabAppearance(productLabel?: string, product?: string) {
  document.title = productLabel || '目次 Mokuji · 阅读书架';
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (icon) icon.href = productLabel ? productFaviconSvg(product) : '/favicon.svg';
}
