/**
 * Google Analytics 4. Chỉ tải sau khi người dùng đồng ý, và chỉ gửi tên thao tác:
 * không bao giờ truyền giá xe, thu nhập, khoản vay hay nội dung góp ý vào track().
 */
const GA_ID: string = import.meta.env.VITE_GA_ID || '';
const KEY = 'easyvay.analytics';

type Consent = 'yes' | 'no' | null;
type Win = Window & { dataLayer?: unknown[] } & Record<string, unknown>;
const win = window as unknown as Win;

export const analyticsOn = GA_ID !== '';

const stored = (): Consent => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'yes' || v === 'no' ? v : null;
  } catch {
    return null;
  }
};

let consent = stored();
let loaded = false;
// Thao tác trước khi người dùng trả lời được giữ trong bộ nhớ; từ chối thì xóa.
let waiting: string[] = [];

function gtag(..._args: unknown[]) {
  // gtag.js chỉ hiểu đối tượng `arguments`, không hiểu mảng.
  // eslint-disable-next-line prefer-rest-params
  (win.dataLayer = win.dataLayer || []).push(arguments);
}

/** Link chia sẻ chứa số liệu sau dấu #, nên chỉ gửi địa chỉ trang và nguồn utm. */
function pageUrl() {
  const utm = [...new URLSearchParams(location.search)].filter(([k]) => k.startsWith('utm_'));
  const query = new URLSearchParams(utm).toString();
  return location.origin + location.pathname + (query ? `?${query}` : '');
}

function start() {
  win[`ga-disable-${GA_ID}`] = false;
  if (!loaded) {
    loaded = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', GA_ID, { page_location: pageUrl(), allow_google_signals: false, allow_ad_personalization_signals: false });
    const el = document.createElement('script');
    el.async = true;
    el.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(el);
  }
  waiting.forEach((name) => gtag('event', name));
  waiting = [];
}

function stop() {
  win[`ga-disable-${GA_ID}`] = true;
  waiting = [];
  const parent = location.hostname.split('.').slice(-2).join('.');
  document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => n.startsWith('_ga')).forEach((n) => {
    for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${parent}`]) document.cookie = `${n}=; max-age=0; path=/${domain}`;
  });
}

export const getConsent = () => consent;

export function setConsent(yes: boolean) {
  consent = yes ? 'yes' : 'no';
  try {
    localStorage.setItem(KEY, consent);
  } catch {
    /* không lưu được thì hỏi lại ở lần sau */
  }
  if (yes) start();
  else stop();
}

export function track(name: string) {
  if (!analyticsOn || consent === 'no') return;
  if (consent === 'yes') gtag('event', name);
  else if (waiting.length < 50) waiting.push(name);
}

if (analyticsOn && consent === 'yes') start();
