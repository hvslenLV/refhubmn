import { useEffect, useState } from 'react';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { copyText, type Campaign } from '@/lib/refhub';

function Code({ title, code }: { title: string; code: string }) {
  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-muted-foreground">{title}</p>
        <Button size="sm" variant="outline" onClick={() => copyText(code)}><Copy />Хуулах</Button>
      </div>
      <pre className="snippet">{code}</pre>
    </div>
  );
}

export function TrackingSnippet({ campaign }: { campaign: Campaign }) {
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const [tab, setTab] = useState<'owner' | 'dev'>('owner');
  const days = campaign.cookie_days;
  const api = `${origin}/api/public/conversions`;
  const token = campaign.tracking_key;

  const capture = `<!-- RefHub tracking — бүх хуудасны <head> дотор -->
<script>
(function () {
  var KEY = 'refhub_ref';
  var MAX_AGE = ${days * 86400}; // ${days} хоног

  function readCookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|;\\\\s*)' + name + '=([^;]+)'));
    return m ? decodeURIComponent(m[1]) : '';
  }
  function getRef() {
    var v = readCookie(KEY);
    if (!v) { try { v = localStorage.getItem(KEY) || ''; } catch (e) {} }
    return v;
  }

  var ref = new URLSearchParams(location.search).get('ref');
  if (ref && /^[A-Z0-9]{6}$/.test(ref)) {
    var secure = location.protocol === 'https:' ? ';Secure' : '';
    document.cookie = KEY + '=' + ref + ';max-age=' + MAX_AGE + ';path=/;SameSite=Lax' + secure;
    try { localStorage.setItem(KEY, ref); } catch (e) {}
    try {
      var u = new URL(location.href);
      u.searchParams.delete('ref');
      history.replaceState({}, '', u.toString());
    } catch (e) {}
  }

  function addHiddenFields() {
    var v = getRef();
    if (!v) return;
    document.querySelectorAll('form').forEach(function (f) {
      if (!f.querySelector('input[name="refhub_ref"]')) {
        var i = document.createElement('input');
        i.type = 'hidden'; i.name = 'refhub_ref'; i.value = v;
        f.appendChild(i);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addHiddenFields);
  else addHiddenFields();

  window.refhubGetRef = getRef;
})();
</script>`;

  const curl = `curl -X POST ${api} \\
  -H "Authorization: Bearer $REFHUB_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"code":"ТҮНШИЙН_КОД","orderId":"ORD-1001","revenue":59000,"currency":"MNT"}'`;

  const node = `// .env  →  REFHUB_TOKEN=${token}
async function recordRefhubConversion({ code, orderId, revenue }) {
  if (!code) return { ok: true, skipped: true };
  try {
    const res = await fetch('${api}', {
      method: 'POST',
      headers: {
        Authorization: \`Bearer \${process.env.REFHUB_TOKEN}\`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, orderId: String(orderId), revenue, currency: 'MNT' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) console.error('RefHub conversion failed', res.status, data);
    return data;
  } catch (e) {
    console.error('RefHub unreachable', e); // захиалгыг бүү унага
    return { ok: false };
  }
}

// Төлбөр баталгаажсаны дараа:
// await recordRefhubConversion({ code: order.refhub_ref, orderId: order.id, revenue: order.total });`;

  const php = `// wp-config.php  →  putenv('REFHUB_TOKEN=${token}');
add_action('woocommerce_checkout_create_order', function ($order) {
  if (!empty($_COOKIE['refhub_ref'])) {
    $order->update_meta_data('refhub_ref', sanitize_text_field($_COOKIE['refhub_ref']));
  }
});

add_action('woocommerce_payment_complete', function ($order_id) {
  $order = wc_get_order($order_id);
  $ref = $order->get_meta('refhub_ref');
  if (empty($ref)) return;

  $res = wp_remote_post('${api}', [
    'headers' => [
      'Authorization' => 'Bearer ' . getenv('REFHUB_TOKEN'),
      'Content-Type'  => 'application/json',
    ],
    'body' => wp_json_encode([
      'code' => $ref, 'orderId' => (string) $order_id,
      'revenue' => (float) $order->get_total(), 'currency' => 'MNT',
    ]),
    'timeout' => 10,
  ]);
  if (is_wp_error($res)) error_log('RefHub: ' . $res->get_error_message());
});`;

  const python = `# .env  →  REFHUB_TOKEN=${token}
import os, requests

def record_conversion(code: str, order_id: str, revenue: float):
    if not code:
        return None
    try:
        r = requests.post(
            "${api}",
            headers={"Authorization": f"Bearer {os.environ['REFHUB_TOKEN']}"},
            json={"code": code, "orderId": str(order_id), "revenue": revenue, "currency": "MNT"},
            timeout=10,
        )
        return r.json()
    except requests.RequestException as e:
        print("RefHub unreachable", e)  # захиалгыг бүү унага
        return None`;

  const refund = `{ "code": "ТҮНШИЙН_КОД", "orderId": "ORD-1001", "revenue": 59000, "event": "refund" }`;
  const test = `curl -X POST ${api} \\
  -H "Authorization: Bearer $REFHUB_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"code":"ТҮНШИЙН_КОД","orderId":"TEST-001","revenue":100000,"test":true}'

→ { "ok": true, "test": true, "commission": ... }   (өгөгдөлд бичигдэхгүй)`;
  const responses = `{ "ok": true, "conversionId": "3f8b...", "commission": 11800 }
{ "ok": true, "duplicate": true }        ← ижил orderId дахин ирсэн, хэвийн
{ "ok": false, "error": "invalid_code" } ← түншийн код буруу
{ "ok": false, "error": "unauthorized" } ← нууц түлхүүр буруу (401)`;

  return (
    <section className="data-section">
      <h2>Борлуулалтын хяналт (дэлгүүрээ автоматаар холбох)</h2>
      <div className="mb-4 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
        <strong>Анхаар:</strong> Кодыг өөрөө суулгаж чадахгүй бол <strong>вэбсайт хийсэн программисттайгаа ярилцаж</strong>, энэ хэсгийг түүнд илгээгээрэй. Дэлгүүр холбохгүй байсан ч "Борлуулалт бүртгэх" товчоор гараар бүртгэж болно.
      </div>
      <ol className="mb-4 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
        <li>Түнш холбоосоо хуваалцана → хүн дэлгүүрт орно.</li>
        <li><strong className="text-foreground">1-р код</strong> түншийн кодыг {days} хоног санана.</li>
        <li>Хүн худалдан авалт хийж, төлбөр баталгаажна.</li>
        <li><strong className="text-foreground">2-р код</strong> дэлгүүрийн серверээс RefHub руу дүнг мэдэгдэнэ → шимтгэл автоматаар бодогдоно.</li>
      </ol>
      <p className="mb-4 text-sm"><strong>Алтан дүрэм:</strong> 1-р код — <em>хэн</em> ирснийг, 2-р код — <em>хэдэн төгрөг</em> гэдгийг мэдэгдэнэ.</p>

      <div className="mb-2 flex gap-2">
        <Button size="sm" variant={tab === 'owner' ? 'default' : 'outline'} onClick={() => setTab('owner')}>1. Дэлгүүр эзэнд</Button>
        <Button size="sm" variant={tab === 'dev' ? 'default' : 'outline'} onClick={() => setTab('dev')}>2. Программистэд</Button>
      </div>

      {tab === 'owner' ? (
        <>
          <p className="mt-3 text-sm text-muted-foreground">
            Дэлгүүрийн <strong className="text-foreground">бүх хуудасны</strong> <code>&lt;head&gt;</code> дотор (эсвэл <code>&lt;/body&gt;</code>-ийн өмнө) хуулж тавина. Shopify, WordPress зэрэгт "Custom code / Header scripts" хэсэгт байрлуулна.
          </p>
          <p className="mt-2 text-sm text-warning">Shopify дээр борлуулалт автоматаар бүртгэгдэхгүй. Борлуулалтаа "Борлуулалт бүртгэх" товчоор гараар оруулна уу.</p>
          <Code title="1-р код · Бүх хуудсанд" code={capture} />
          <p className="mt-3 text-xs text-muted-foreground">Юу хийдэг: ?ref= уншина → cookie {days} хоног → localStorage нөөц (Safari) → хаягийг цэвэрлэнэ → захиалгын form-д refhub_ref нэмнэ.</p>
        </>
      ) : (
        <>
          <p className="mt-3 text-sm text-muted-foreground">
            <strong className="text-foreground">Зөвхөн төлбөр баталгаажсаны дараа</strong>, дэлгүүрийн <strong className="text-foreground">сервер</strong> дээрээс дуудна (хуудас ачаалагдах үед биш). Түншийн кодыг <code>refhub_ref</code> cookie эсвэл form талбараас авна.
          </p>
          <div className="mt-3 overflow-x-auto text-sm">
            <table className="w-full"><tbody>
              <tr><td><code>code</code></td><td>заавал</td><td>Түншийн код</td></tr>
              <tr><td><code>orderId</code></td><td>заавал</td><td>Давтагдашгүй захиалгын дугаар</td></tr>
              <tr><td><code>revenue</code></td><td>заавал</td><td>Дүн (₮)</td></tr>
              <tr><td><code>currency</code></td><td>—</td><td>MNT</td></tr>
              <tr><td><code>event</code></td><td>—</td><td>sale / refund</td></tr>
              <tr><td><code>test</code></td><td>—</td><td>true бол хадгалагдахгүй</td></tr>
            </tbody></table>
          </div>
          <Code title="Нууц түлхүүр (REFHUB_TOKEN) — серверийн env-д хадгал" code={token} />
          <Code title="cURL" code={curl} />
          <Code title="Node.js / Next.js" code={node} />
          <Code title="PHP (WooCommerce)" code={php} />
          <Code title="Python" code={python} />
          <Code title="Буцаалт (refund) — борлуулалтыг татгалзсан болгоно" code={refund} />
          <Code title="Хариу" code={responses} />
          <Code title="🧪 Тест" code={test} />
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Түлхүүрийг зөвхөн серверийн env-д хадгал, хөтөч рүү бүү гарга, log-д бүү хэвлэ.</li>
            <li>orderId давтагдашгүй байх — дахин илгээхэд <code>duplicate: true</code> ирнэ.</li>
            <li>RefHub хариу өгөхгүй байсан ч захиалгаа бүү унага.</li>
            <li>401 → түлхүүр шалга · invalid_code → түншийн код шалга.</li>
            <li>Checkout өөр домэйн дээр бол <code>?ref=</code>-ийг дамжуул.</li>
          </ul>
        </>
      )}
      <p className="mt-3 text-xs text-warning">Нууц түлхүүрийг дэлгүүрийн хуудас, нийтийн код эсвэл түншүүдэд бүү илгээ.</p>
    </section>
  );
}
