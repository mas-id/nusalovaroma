import { categories } from './data/category.js';
import { products } from './data/product.js';

var C = Object.fromEntries(
  categories.map(function (category) {
    return [category.id, [category.name, category.color || '#E8F0E3']];
  }),
);
var P = products.map(function (product) {
  return [product.name, product.category, product.description, product.specifications];
});
var $ = function (s) {
  return document.querySelector(s);
};
var langAttr = function (text) {
  var key = window.langKeyForEnglish(text);
  return key ? ' data-lang="' + key + '"' : '';
};
var langSpan = function (text) {
  var key = window.langKeyForEnglish(text);
  return key ? '<span data-lang="' + key + '">' + text + '</span>' : text;
};
var cur = 0,
  filter = 'all';
function sw(i) {
  var c = C[P[i][1]];
  if (products[i]?.images?.[0])
    return (
      '<div class="sw" role="img" aria-label="' +
      products[i].name +
      '" data-lang-aria-label' +
      langAttr(products[i].name) +
      ' style="background:url(' +
      products[i].images[0] +
      ') center 45%/cover" data-open-product="' +
      i +
      '"></div>'
    );
  return (
    '<div class="sw" style="background:' +
    c[1] +
    '" data-open-product="' +
    i +
    '"' +
    langAttr(c[0]) +
    '>' +
    c[0] +
    '</div>'
  );
}
function card(i) {
  return (
    '<article class="pc">' +
    sw(i) +
    '<div class="in"><h3' +
    langAttr(products[i].name) +
    '>' +
    products[i].name +
    '</h3><p' +
    langAttr(products[i].description) +
    '>' +
    products[i].description +
    '</p><div class="acts"><button class="btn ghost sm text-ink" data-open-product="' +
    i +
    '"' +
    langAttr('Details') +
    '>Details</button><button class="btn sm"' +
    langAttr('Quote') +
    ' onclick="quote(' +
    i +
    ')">Quote</button></div></div></article>'
  );
}
function opts(sel) {
  var h = '';
  P.forEach(function (p, i) {
    h += '<option value="' + i + '"' + langAttr(p[0]) + '>' + p[0] + '</option>';
  });
  sel.innerHTML = h;
}
opts($('#qp'));
opts($('#fp'));
$('#tiles').innerHTML =
  Object.keys(C)
    .slice(0, 4)
    .map(function (k) {
      return (
        '<a class="tile' +
        (k == 'coconut' ? ' coco' : k == 'oils' ? ' eo' : k == 'biomass' ? ' bio' : k == 'feed' ? ' feed' : '') +
        '" href="#products" onclick="setF(\'' +
        k +
        '\')" style="background-color:' +
        C[k][1] +
        '"><i></i><b' +
        langAttr(C[k][0]) +
        '>' +
        C[k][0] +
        '</b><span data-lang="viewProducts" data-lang-values=\'{"count":' +
        P.filter(function (p) {
          return p[1] == k;
        }).length +
        "}'>" +
        window.textForKey('viewProducts', {
          count: P.filter(function (p) {
            return p[1] == k;
          }).length,
        }) +
        '</span></a>'
      );
    })
    .join('') +
  '<a class="tile all" href="#products" onclick="setF(\'all\')"><b' +
  langAttr('All products') +
  '>All products</b><span' +
  langAttr('Spices, cocoa, furniture and more') +
  '>Spices, cocoa, furniture and more</span></a>';
$('#featured').innerHTML = [0, 5, 8, 4].map(card).join('');
function setF(k) {
  filter = k;
  renderAll();
}
function renderAll() {
  var h =
    '<button class="chip" aria-pressed="' +
    (filter == 'all') +
    '" onclick="setF(\'all\')"' +
    langAttr('All') +
    '>All</button>';
  Object.keys(C).forEach(function (k) {
    h +=
      '<button class="chip" aria-pressed="' +
      (filter == k) +
      '" onclick="setF(\'' +
      k +
      '\')"' +
      langAttr(C[k][0]) +
      '>' +
      C[k][0] +
      '</button>';
  });
  var options = '<option value="all"' + langAttr('All categories') + '>All categories</option>';
  Object.keys(C).forEach(function (k) {
    options += '<option value="' + k + '"' + langAttr(C[k][0]) + '>' + C[k][0] + '</option>';
  });
  $('#chips').innerHTML =
    h +
    '<select class="category-filter" aria-label="Filter products by category" data-lang-aria-label data-lang="filterByCategory">' +
    options +
    '</select>';
  var categoryFilter = $('#chips .category-filter');
  categoryFilter.value = filter;
  categoryFilter.addEventListener('change', function () {
    setF(categoryFilter.value);
  });
  $('#all').innerHTML = P.map(function (p, i) {
    return filter == 'all' || p[1] == filter ? card(i) : '';
  }).join('');
}
function openP(i) {
  cur = i;
  renderP();
  location.hash = 'product';
  scrollTo(0, 0);
}
function renderP() {
  var p = P[cur],
    c = C[p[1]];
  $('#pcrumb').setAttribute('data-lang', window.langKeyForEnglish(products[cur].name));
  $('#pcrumb').textContent = products[cur].name;
  $('#pname').setAttribute('data-lang', window.langKeyForEnglish(products[cur].name));
  $('#pname').textContent = products[cur].name;
  $('#pdesc').setAttribute('data-lang', window.langKeyForEnglish(products[cur].description));
  $('#pdesc').textContent = products[cur].description;
  var im = $('#pimg');
  if (products[cur]?.images?.[0]) {
    im.style.background = 'url(' + products[cur].images[0] + ') center/cover';
    im.style.aspectRatio = products[cur].imageArs?.[0] || '1';
    im.textContent = '';
    im.setAttribute('role', 'img');
    im.setAttribute('aria-label', p[0]);
    im.setAttribute('data-lang-aria-label', '');
    im.setAttribute('data-lang', window.langKeyForEnglish(p[0]));
  } else {
    im.style.background = c[1];
    im.style.aspectRatio = '';
    im.setAttribute('data-lang', 'productPhoto');
    im.setAttribute('data-lang-values', JSON.stringify({ name: p[0] }));
    im.textContent = window.textForKey('productPhoto', { name: p[0] });
    im.removeAttribute('role');
    im.removeAttribute('aria-label');
  }
  $('#ptable').innerHTML = [['Category', c[0]]]
    .concat(p[3] || [])
    .map(function (r) {
      var value = String(r[1])
        .split(/<br\s*\/?\s*>/i)
        .map(langSpan)
        .join('<br>');
      return '<tr><th' + langAttr(r[0]) + '>' + r[0] + '</th><td>' + value + '</td></tr>';
    })
    .join('');
  $('#related').innerHTML = P.map(function (q, i) {
    return i != cur && q[1] == p[1] ? card(i) : '';
  }).join('');
  $('#pquote').onclick = function (e) {
    e.preventDefault();
    quote(cur);
  };
}
function quote(i) {
  $('#fp').value = i;
  resetForm();
  location.hash = 'contact';
  scrollTo(0, 0);
}
$('#qb').addEventListener('submit', function (e) {
  e.preventDefault();
  $('#fp').value = $('#qp').value;
  $('#fq').value = $('#qq').value;
  $('#fu').value = $('#qu').value;
  $('#fd').value = $('#qd').value;
  resetForm();
  location.hash = 'contact';
});
$('#rfq').addEventListener('submit', function (e) {
  e.preventDefault();
  $('#sum').setAttribute('data-lang', 'requestReceived');
  $('#sum').setAttribute(
    'data-lang-values',
    JSON.stringify({
      quantity: $('#fq').value,
      unit: $('#fu').value.toLowerCase(),
      product: P[$('#fp').value][0],
      destination: $('#fd').value,
      email: $('#fe').value,
    }),
  );
  $('#sum').textContent = window.textForKey('requestReceived', JSON.parse($('#sum').dataset.langValues));
  $('#rfq').hidden = true;
  $('#done').hidden = false;
});
function resetForm() {
  $('#rfq').hidden = false;
  $('#done').hidden = true;
}
var tt;
function toast(m, key) {
  var t = $('#toast');
  t.textContent = m;
  if (key) t.setAttribute('data-lang', key);
  var key = window.langKeyForEnglish(m);
  if (!t.dataset.lang && key) t.setAttribute('data-lang', key);
  if (t.dataset.lang) window.translatePage();
  t.hidden = false;
  clearTimeout(tt);
  tt = setTimeout(function () {
    t.hidden = true;
  }, 2400);
}
window.toast = toast;
window.toastKey = function (key) {
  toast(window.textForKey(key), key);
};
var V = ['home', 'products', 'product', 'quality', 'insights', 'article', 'about', 'contact'];
function route() {
  var hash = location.hash.slice(1);
  var h = hash.split('?')[0];
  if (V.indexOf(h) < 0) h = 'home';
  document.querySelectorAll('[data-view]').forEach(function (s) {
    s.hidden = s.dataset.view !== h;
  });
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    var on =
      a.dataset.nav === h ||
      (h == 'product' && a.dataset.nav == 'products') ||
      (h == 'article' && a.dataset.nav == 'insights');
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  if (h == 'products') renderAll();
  if (h == 'product') renderP();
  if (h == 'home') window.articleController?.renderHomeNews();
  if (h == 'insights') window.articleController?.renderInsights();
  if (h == 'article') window.articleController?.openFromHash();
  scrollTo(0, 0);
}
var th;
try {
  th = localStorage.getItem('th');
} catch (e) {}
function curTheme() {
  return th || 'light';
}
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  $('#theme').setAttribute('aria-pressed', String(t == 'dark'));
}
var tm;
$('#theme').onclick = function () {
  th = curTheme() == 'dark' ? 'light' : 'dark';
  var h = document.documentElement,
    red = matchMedia('(prefers-reduced-motion:reduce)').matches;
  try {
    localStorage.setItem('th', th);
  } catch (e) {}
  if (document.startViewTransition) {
    if (!red) h.classList.add('reveal');
    var r = $('#theme').getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2,
      rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var vt = document.startViewTransition(function () {
      applyTheme(th);
    });
    vt.finished.then(
      function () {
        h.classList.remove('reveal');
      },
      function () {
        h.classList.remove('reveal');
      },
    );
    if (!red)
      vt.ready
        .then(function () {
          document.documentElement.animate(
            {
              clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'],
            },
            {
              duration: 1100,
              easing: 'ease-in-out',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(function () {});
  } else {
    h.classList.add('theming');
    applyTheme(th);
    clearTimeout(tm);
    tm = setTimeout(function () {
      h.classList.remove('theming');
    }, 1000);
  }
};
var menuToggle = $('#menu-toggle');
var topHeader = document.querySelector('header.top');
menuToggle.addEventListener('click', function () {
  var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuToggle.dataset.lang = expanded ? 'openMenu' : 'closeMenu';
  window.translatePage();
  topHeader.classList.toggle('menu-open', !expanded);
});
document.querySelectorAll('#main-nav a, #main-nav button').forEach(function (link) {
  link.addEventListener('click', function () {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.dataset.lang = 'openMenu';
    window.translatePage();
    topHeader.classList.remove('menu-open');
  });
});
document.addEventListener('click', function (event) {
  var button = event.target.closest('[data-open-product]');
  if (button) openP(Number(button.dataset.openProduct));
});
Object.assign(window, { setF: setF, openP: openP, quote: quote, resetForm: resetForm, toast: toast });
applyTheme(curTheme());
addEventListener('hashchange', route);
route();
