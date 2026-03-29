const CATEGORIES = [...new Set(SEARCH_INDEX.map(i=>i.category))];

addEventListener('fetch', event => event.respondWith(handleRequest(event.request)));
const cors = { 'Access-Control-Allow-Origin':'*', 'Content-Type':'application/json' };

function search(q, category) {
  const ql = q.toLowerCase();
  let results = SEARCH_INDEX;
  if (category) results = results.filter(i=>i.category===category);
  if (q) results = results.filter(i =>
    i.title.toLowerCase().includes(ql) ||
    i.desc.toLowerCase().includes(ql) ||
    i.tags.some(t=>t.includes(ql)) ||
    i.category.includes(ql)
  );
  return results;
}

async function handleRequest(request) {
  const url = new URL(request.url);
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

  if (url.pathname === '/health') return new Response(JSON.stringify({ status:'ok', worker:'search-blackroadio', version:'2.0.0', indexed: SEARCH_INDEX.length }), { headers: cors });

  if (url.pathname === '/index') return new Response(JSON.stringify({ items: SEARCH_INDEX, total: SEARCH_INDEX.length, categories: CATEGORIES }), { headers: cors });

  if (url.pathname === '/categories') return new Response(JSON.stringify({ categories: CATEGORIES.map(c=>({ name:c, count: SEARCH_INDEX.filter(i=>i.category===c).length })) }), { headers: cors });

  if (url.pathname === '/search' || url.pathname === '/') {
    const q = url.searchParams.get('q') || '';
    const category = url.searchParams.get('category') || '';
    if (request.headers.get('Accept')?.includes('text/html') && !q && url.pathname === '/') {
      return new Response(searchHTML(), { headers: { 'Content-Type':'text/html' } });
    }
    const results = search(q, category);
    return new Response(JSON.stringify({ query:q, category:category||null, results, total: results.length }), { headers: cors });
  }

  if (url.pathname === '/suggest') {
    const q = (url.searchParams.get('q') || '').toLowerCase();
    if (!q || q.length < 2) return new Response(JSON.stringify({ suggestions:[] }), { headers: cors });
    const titles = SEARCH_INDEX.filter(i=>i.title.toLowerCase().startsWith(q) || i.tags.some(t=>t.startsWith(q))).slice(0,5).map(i=>i.title);
    return new Response(JSON.stringify({ suggestions: titles, query: q }), { headers: cors });
  }

  return new Response(JSON.stringify({ error:'not found', endpoints:['/search?q=&category=','/index','/categories','/suggest?q=','/health'] }), { status:404, headers: cors });
}

function searchHTML() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BlackRoad Search</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#000;color:#fff;font-family:-apple-system,sans-serif;min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:60px 20px}
h1{font-size:40px;font-weight:700;background:linear-gradient(135deg,#F5A623,#FF1D6C,#9C27B0,#2979FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:8px;text-align:center}
.sub{color:#555;font-size:14px;margin-bottom:40px}
.search-box{position:relative;width:100%;max-width:640px;margin-bottom:16px}
input{width:100%;padding:16px 24px;background:#0a0a0a;border:1px solid #222;border-radius:50px;color:#fff;font-size:16px;outline:none;transition:border-color .2s}
input:focus{border-color:#FF1D6C}
.categories{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:32px;width:100%;max-width:640px}
.cat{font-size:12px;background:#0a0a0a;border:1px solid #1a1a1a;padding:5px 14px;border-radius:20px;cursor:pointer;color:#666;transition:all .2s;text-transform:capitalize}
.cat:hover,.cat.active{background:#FF1D6C15;border-color:#FF1D6C40;color:#FF1D6C}
.results{width:100%;max-width:640px}
.result{background:#0a0a0a;border:1px solid #111;border-radius:12px;padding:16px;margin-bottom:10px;transition:border-color .2s;cursor:pointer}
.result:hover{border-color:#333}
.result-cat{font-size:10px;color:#FF1D6C;text-transform:uppercase;letter-spacing:.08em;margin-bottom:4px}
.result-title{font-size:15px;font-weight:600;margin-bottom:4px}
.result-title a{color:#fff;text-decoration:none}
.result-title a:hover{color:#FF1D6C}
.result-desc{font-size:13px;color:#666;margin-bottom:8px}
.result-tags{display:flex;gap:4px;flex-wrap:wrap}
.tag{font-size:10px;background:#111;border:1px solid #1a1a1a;padding:2px 7px;border-radius:20px;color:#555}
.count{color:#555;font-size:12px;margin-bottom:16px;text-align:center;width:100%;max-width:640px}
footer{margin-top:40px;color:#333;font-size:12px}
</style></head><body>
<h1>BlackRoad Search</h1>
<p class="sub">Search across all BlackRoad products, docs, and repos</p>
<div class="search-box"><input type="text" id="q" placeholder="Search..." autofocus oninput="doSearch()"></div>
<div class="categories" id="cats"></div>
<div class="count" id="count"></div>
<div class="results" id="results"></div>
<footer>search.blackroad.io — © BlackRoad OS, Inc.</footer>
<script>
let activeCat = '';
async function init() {
  const d = await fetch('/categories').then(r=>r.json());
  document.getElementById('cats').innerHTML = '<span class="cat active" onclick="setCat(\\'\\',this)">All</span>' +
    d.categories.map(c=>'<span class="cat" onclick="setCat(\\''+c.name+'\\',this)">'+c.name+' ('+c.count+')</span>').join('');
  doSearch();
}
function setCat(cat, el) {
  activeCat = cat;
  document.querySelectorAll('.cat').forEach(e=>e.classList.remove('active'));
  el.classList.add('active');
  doSearch();
}
async function doSearch() {
  const q = document.getElementById('q').value;
  const url = '/search?q='+encodeURIComponent(q)+(activeCat?'&category='+activeCat:'');
  const d = await fetch(url).then(r=>r.json());
  document.getElementById('count').textContent = d.total + ' results' + (q?' for "'+q+'"':'');
  document.getElementById('results').innerHTML = d.results.map(r=>
    '<div class="result"><div class="result-cat">'+r.category+'</div>' +
    '<div class="result-title"><a href="'+r.url+'" target="_blank">'+r.title+'</a></div>' +
    '<div class="result-desc">'+r.desc+'</div>' +
    '<div class="result-tags">'+r.tags.slice(0,5).map(t=>'<span class="tag">'+t+'</span>').join('')+'</div></div>'
  ).join('') || '<p style="color:#555;text-align:center;padding:40px">No results found</p>';
}
init();
</script>
</body></html>`;
}

