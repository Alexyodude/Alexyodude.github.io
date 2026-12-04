/* Day view: route.genui.days[n] holds OpenUI Lang for trip day n (plan, other ways to do the day, hour-by-hour
   options), written by the trip bot. It is drawn with the vendored OpenUI browser bundle
   (@openuidev/browser-bundle 0.2.4, vendor/openui), loaded on first use because it is 3 MB. */

let loading = null;
let root = null;

function loadOpenUI() {
  if (window.__OpenUI) return Promise.resolve(window.__OpenUI);
  loading ||= new Promise((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'vendor/openui/openui-styles.css';
    document.head.append(css);
    const js = document.createElement('script');
    js.src = 'vendor/openui/openui-bundle.min.js';
    js.onload = () => (window.__OpenUI ? resolve(window.__OpenUI) : reject(new Error('the day view did not start')));
    js.onerror = () => { loading = null; reject(new Error('the day view did not download; try again with a connection')); };
    document.head.append(js);
  });
  return loading;
}

export const dayProgram = (route, n) => route?.genui?.days?.[String(n)] || '';

export async function openDay(title, program) {
  const dlg = document.getElementById('dlg-day');
  const box = document.getElementById('day-ui');
  document.getElementById('day-title').textContent = title;
  box.textContent = 'Loading…';
  if (!dlg.open) dlg.showModal();
  try {
    const { React, createRoot, Renderer, openuiChatLibrary } = await loadOpenUI();
    root?.unmount();
    box.textContent = '';
    root = createRoot(box);
    root.render(React.createElement(Renderer, { response: program, library: openuiChatLibrary }));
  } catch (e) {
    box.textContent = `Couldn’t show this day: ${e.message}`;
  }
}
