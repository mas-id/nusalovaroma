import { products } from './data/product.js';

const articleFiles = [
  { id: '20261215081030', productId: '' },
  { id: '20261128090000', productId: 'palmKernelCake' },
  { id: '20261110100000', productId: 'patchouliOil' },
  { id: '20261022100000', productId: 'desiccatedCoconut' },
  { id: '20261005100000', productId: 'virginCoconutOil' },
  { id: '20260918100000', productId: 'woodPellets' },
  { id: '20260902100000', productId: '' },
  { id: '20260814100000', productId: '' },
];

const cache = new Map();
let selectedTopic = 'all';
let currentArticleId = articleFiles[0].id;

function language() {
  return document.documentElement.lang === 'id' ? 'id' : 'en';
}

async function loadArticleFile(id, locale = language()) {
  const cacheKey = locale + ':' + id;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  const articlePath = './articles/' + id + '.' + locale + '.html';
  const load = fetch(articlePath)
    .then(function (response) {
      if (!response.ok) throw new Error('Could not load article ' + id + ' (' + locale + ')');
      return response.text();
    })
    .then(function (markup) {
      const parsed = new DOMParser().parseFromString(markup, 'text/html');
      const root = parsed.querySelector('article');
      if (!root) throw new Error('Article file is missing its article element: ' + id);
      const sourceUrl = new URL(articlePath, document.baseURI);
      root.querySelectorAll('img[src]').forEach(function (image) {
        image.src = new URL(image.getAttribute('src'), sourceUrl).href;
      });
      const children = Array.from(root.children);
      const category = root.querySelector(':scope > span');
      const title = root.querySelector(':scope > h1');
      const date = children.find(function (child) {
        return child.tagName === 'P';
      });
      const gallery = children.find(function (child) {
        return child.tagName === 'DIV';
      });
      if (!category || !title || !date || !gallery) throw new Error('Article file has an incomplete header: ' + id);
      const galleryIndex = children.indexOf(gallery);
      const bodyNodes = children.slice(galleryIndex + 1);
      const summary = bodyNodes.find(function (child) {
        return child.tagName === 'P';
      });
      return {
        id: id,
        category: category,
        title: title.textContent.trim(),
        date: date.textContent.trim(),
        gallery: gallery,
        bodyNodes: bodyNodes,
        summary: summary ? summary.textContent.trim() : '',
      };
    });

  cache.set(cacheKey, load);
  return load;
}

async function getAllArticles() {
  return Promise.all(
    articleFiles.map(function (file) {
      return loadArticleFile(file.id);
    }),
  );
}

function makeCard(article) {
  const link = document.createElement('a');
  link.className = 'news-card';
  link.href = '#article?id=' + article.id;
  link.dataset.articleId = article.id;

  const date = document.createElement('time');
  date.textContent = article.date;
  const details = document.createElement('div');
  const category = article.category.cloneNode(true);
  const title = document.createElement('h3');
  title.textContent = article.title;
  const summary = document.createElement('p');
  summary.textContent = article.summary;
  details.append(category, title, summary);

  const read = document.createElement('span');
  read.className = 'news-read';
  read.textContent = window.textForKey('read');
  link.append(date, details, read);
  return link;
}

async function renderHomeNews() {
  const target = document.querySelector('#homenews');
  if (!target) return;
  const articles = await getAllArticles();
  target.replaceChildren(...articles.slice(0, 3).map(makeCard));
  const featured = articles[0];
  document.querySelector('#featured-article-title').textContent = featured.title;
  document.querySelector('#featured-article-summary').textContent = featured.summary;
  copyGallery(featured.gallery, document.querySelector('#featured-article-photo'));
}

async function renderInsights() {
  const list = document.querySelector('#insight-list');
  if (!list) return;
  const articles = await getAllArticles();
  const filters = document.querySelector('#insight-chips');
  const labels = [
    ['all', 'all'],
    ['milestones', 'newsCategoryMilestones'],
    ['products', 'newsCategoryProducts'],
    ['export', 'newsCategoryExport'],
  ];
  filters.replaceChildren(
    ...labels.map(function (item) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.dataset.newsCategory = item[0];
      button.dataset.lang = item[1];
      button.setAttribute('aria-pressed', String(selectedTopic === item[0]));
      button.textContent = window.textForKey(item[1]);
      return button;
    }),
  );
  const select = document.createElement('select');
  select.className = 'category-filter';
  select.dataset.lang = 'filterTopic';
  select.dataset.langAriaLabel = '';
  select.setAttribute('aria-label', window.textForKey('filterTopic'));
  labels.forEach(function (item) {
    const option = document.createElement('option');
    option.value = item[0];
    option.dataset.lang = item[1];
    option.textContent = window.textForKey(item[1]);
    select.append(option);
  });
  select.value = selectedTopic;
  filters.append(select);
  list.replaceChildren(
    ...articles
      .filter(function (article) {
        return selectedTopic === 'all' || article.category.dataset.topic === selectedTopic;
      })
      .map(makeCard),
  );
}

function copyGallery(source, destination) {
  destination.replaceChildren();
  const images = Array.from(source.querySelectorAll('img'));
  if (images.length <= 1) {
    destination.append(
      ...Array.from(source.childNodes).map(function (node) {
        return node.cloneNode(true);
      }),
    );
    return;
  }

  const slider = document.createElement('div');
  slider.className = 'article-slider';
  const viewport = document.createElement('div');
  viewport.className = 'article-slider-viewport';
  const track = document.createElement('div');
  track.className = 'article-slider-track';
  images.forEach(function (image, index) {
    const slide = document.createElement('div');
    slide.className = 'article-slide';
    slide.hidden = index !== 0;
    slide.append(image.cloneNode(true));
    track.append(slide);
  });
  viewport.append(track);

  let currentSlide = 0;
  const controls = document.createElement('div');
  controls.className = 'article-slider-controls';
  function move(direction) {
    const slides = track.children;
    slides[currentSlide].hidden = true;
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    slides[currentSlide].hidden = false;
    count.textContent = currentSlide + 1 + ' / ' + slides.length;
  }
  const previous = document.createElement('button');
  previous.type = 'button';
  previous.className = 'article-slider-button';
  previous.textContent = '‹';
  previous.setAttribute('aria-label', language() === 'id' ? 'Foto sebelumnya' : 'Previous photo');
  previous.addEventListener('click', function () {
    move(-1);
  });
  const count = document.createElement('span');
  count.className = 'article-slider-count';
  count.textContent = '1 / ' + images.length;
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'article-slider-button';
  next.textContent = '›';
  next.setAttribute('aria-label', language() === 'id' ? 'Foto berikutnya' : 'Next photo');
  next.addEventListener('click', function () {
    move(1);
  });
  controls.append(previous, count, next);
  slider.append(viewport, controls);
  destination.append(slider);
}

async function renderArticle(id) {
  currentArticleId = articleFiles.some(function (item) {
    return item.id === id;
  })
    ? id
    : articleFiles[0].id;
  const file = articleFiles.find(function (item) {
    return item.id === currentArticleId;
  });
  const article = await loadArticleFile(currentArticleId);
  const category = document.querySelector('#article-category');
  category.className = article.category.className;
  category.textContent = article.category.textContent;
  document.querySelector('#article-crumb').textContent = article.title;
  document.querySelector('#article-title').textContent = article.title;
  document.querySelector('#article-meta').textContent = article.date;
  copyGallery(article.gallery, document.querySelector('#article-gallery'));
  const body = document.querySelector('#article-body');
  body.replaceChildren(
    ...article.bodyNodes.map(function (node) {
      return node.cloneNode(true);
    }),
  );

  const related = document.querySelector('#article-related');
  related.replaceChildren();
  const product =
    file.productId &&
    products.find(function (item) {
      return item.id === file.productId;
    });
  const sectionTitle = document.createElement('h3');
  if (product) {
    sectionTitle.dataset.lang = 'relatedProduct';
    related.append(sectionTitle);
    const link = document.createElement('a');
    link.className = 'btn';
    link.href = '#product';
    link.dataset.relatedProduct = String(products.indexOf(product));
    const productKey = window.langKeyForEnglish(product.name);
    if (productKey) link.dataset.lang = productKey;
    link.textContent = window.textForEnglish(product.name);
    related.append(link);
  } else {
    sectionTitle.dataset.lang = 'topicQuestions';
    sectionTitle.textContent = window.textForKey('topicQuestions');
    const copy = document.createElement('p');
    copy.dataset.lang = 'articleContactCopy';
    copy.textContent = window.textForKey('articleContactCopy');
    const contact = document.createElement('a');
    contact.className = 'btn';
    contact.href = '#contact';
    contact.dataset.lang = 'contactTeam';
    contact.textContent = window.textForKey('contactTeam');
    related.append(sectionTitle, copy, contact);
  }

  const more = document.querySelector('#article-more');
  more.replaceChildren(
    ...(await getAllArticles())
      .filter(function (item) {
        return item.id !== article.id;
      })
      .slice(0, 3)
      .map(function (item) {
        const link = document.createElement('a');
        link.className = 'more';
        link.href = '#article?id=' + item.id;
        link.dataset.articleId = item.id;
        link.textContent = item.title;
        return link;
      }),
  );
}

function openArticle(id) {
  currentArticleId = id;
  location.hash = 'article?id=' + encodeURIComponent(id);
  renderArticle(id);
  window.scrollTo(0, 0);
}

function openFromHash() {
  const query = location.hash.split('?')[1] || '';
  const id = new URLSearchParams(query).get('id') || articleFiles[0].id;
  renderArticle(id);
}

document.querySelector('#insight-chips')?.addEventListener('click', function (event) {
  const button = event.target.closest('[data-news-category]');
  if (!button) return;
  selectedTopic = button.dataset.newsCategory;
  document.querySelectorAll('#insight-chips [data-news-category]').forEach(function (item) {
    item.setAttribute('aria-pressed', String(item === button));
  });
  renderInsights();
});
document.querySelector('#insight-chips')?.addEventListener('change', function (event) {
  if (!event.target.matches('.category-filter')) return;
  selectedTopic = event.target.value;
  renderInsights();
});

document.addEventListener('click', function (event) {
  const articleLink = event.target.closest('[data-article-id]');
  if (articleLink) {
    event.preventDefault();
    openArticle(articleLink.dataset.articleId);
    return;
  }
  const productLink = event.target.closest('[data-related-product]');
  if (productLink) {
    event.preventDefault();
    window.openP(Number(productLink.dataset.relatedProduct));
  }
});

document.querySelector('#newsletter-form')?.addEventListener('submit', function (event) {
  event.preventDefault();
  document.querySelector('#newsletter-form').hidden = true;
  document.querySelector('#newsletter-success').hidden = false;
});

document.addEventListener('site-language-change', function () {
  renderHomeNews();
  renderInsights();
  if (location.hash.startsWith('#article')) openFromHash();
});

window.articleController = {
  renderHomeNews: renderHomeNews,
  renderInsights: renderInsights,
  openFromHash: openFromHash,
};
window.openArticle = openArticle;
renderHomeNews();
renderInsights();
