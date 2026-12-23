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
var cur = 0,
  filter = 'all';
function sw(i) {
  var c = C[P[i][1]];
  if (products[i]?.images?.[0])
    return (
      '<div class="sw" role="img" aria-label="' +
      products[i].name +
      '" style="background:url(' +
      products[i].images[0] +
      ') center 45%/cover" data-open-product="' +
      i +
      '"></div>'
    );
  return '<div class="sw" style="background:' + c[1] + '" data-open-product="' + i + '">' + c[0] + '</div>';
}
function card(i) {
  return (
    '<article class="pc">' +
    sw(i) +
    '<div class="in"><h3>' +
    products[i].name +
    '</h3><p>' +
    products[i].description +
    '</p><div class="acts"><button class="btn ghost sm text-ink" data-open-product="' +
    i +
    '">Details</button><button class="btn sm" onclick="quote(' +
    i +
    ')">Quote</button></div></div></article>'
  );
}
function opts(sel) {
  var h = '';
  P.forEach(function (p, i) {
    h += '<option value="' + i + '">' + p[0] + '</option>';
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
        '"><i></i><b>' +
        C[k][0] +
        '</b><span>View ' +
        P.filter(function (p) {
          return p[1] == k;
        }).length +
        ' products</span></a>'
      );
    })
    .join('') +
  '<a class="tile all" href="#products" onclick="setF(\'all\')"><b>All products</b><span>Spices, cocoa, furniture and more</span></a>';
$('#featured').innerHTML = [0, 5, 8, 4].map(card).join('');
function setF(k) {
  filter = k;
  renderAll();
}
function renderAll() {
  var h = '<button class="chip" aria-pressed="' + (filter == 'all') + '" onclick="setF(\'all\')">All</button>';
  Object.keys(C).forEach(function (k) {
    h +=
      '<button class="chip" aria-pressed="' +
      (filter == k) +
      '" onclick="setF(\'' +
      k +
      '\')">' +
      C[k][0] +
      '</button>';
  });
    var options = '<option value="all">All categories</option>';
  Object.keys(C).forEach(function (k) {
    options += '<option value="' + k + '">' + C[k][0] + '</option>';
  });
  $('#chips').innerHTML = h + '<select class="category-filter" aria-label="Filter products by category">' + options + '</select>';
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
  $('#pcrumb').textContent = products[cur].name;
  $('#pname').textContent = products[cur].name;
  $('#pdesc').textContent = products[cur].description;
  var im = $('#pimg');
  if (products[cur]?.images?.[0]) {
    im.style.background = 'url(' + products[cur].images[0] + ') center/cover';
    im.style.aspectRatio = products[cur].imageArs?.[0] || '1';
    im.textContent = '';
    im.setAttribute('role', 'img');
    im.setAttribute('aria-label', p[0]);
  } else {
    im.style.background = c[1];
    im.style.aspectRatio = '';
    im.textContent = 'Product photo: ' + p[0];
    im.removeAttribute('role');
    im.removeAttribute('aria-label');
  }
  $('#ptable').innerHTML = [['Category', c[0]]]
    .concat(p[3])
    .map(function (r) {
      return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>';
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
  $('#sum').textContent =
    'We received your request for ' +
    $('#fq').value +
    ' ' +
    $('#fu').value.toLowerCase() +
    ' of ' +
    P[$('#fp').value][0].toLowerCase() +
    ' to ' +
    $('#fd').value +
    '. A confirmation will be sent to ' +
    $('#fe').value +
    '.';
  $('#rfq').hidden = true;
  $('#done').hidden = false;
});
function resetForm() {
  $('#rfq').hidden = false;
  $('#done').hidden = true;
}
var tt;
function toast(m) {
  var t = $('#toast');
  t.textContent = m;
  t.hidden = false;
  clearTimeout(tt);
  tt = setTimeout(function () {
    t.hidden = true;
  }, 2400);
}
var V = ['home', 'products', 'product', 'quality', 'about', 'contact'];
function route() {
  var h = location.hash.slice(1);
  if (V.indexOf(h) < 0) h = 'home';
  document.querySelectorAll('[data-view]').forEach(function (s) {
    s.hidden = s.dataset.view !== h;
  });
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    var on = a.dataset.nav === h || (h == 'product' && a.dataset.nav == 'products');
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  if (h == 'products') renderAll();
  if (h == 'product') renderP();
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
  menuToggle.setAttribute('aria-label', expanded ? 'Open navigation menu' : 'Close navigation menu');
  topHeader.classList.toggle('menu-open', !expanded);
});
document.querySelectorAll('#main-nav a, #main-nav button').forEach(function (link) {
  link.addEventListener('click', function () {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    topHeader.classList.remove('menu-open');
  });
});document.addEventListener('click', function (event) {
  var button = event.target.closest('[data-open-product]');
  if (button) openP(Number(button.dataset.openProduct));
});
Object.assign(window, { setF: setF, openP: openP, quote: quote, resetForm: resetForm, toast: toast });
applyTheme(curTheme());
addEventListener('hashchange', route);
route();
