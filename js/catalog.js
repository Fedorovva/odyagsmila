var perPage = 9;
var currentPage = 1;
var sizes = ['S', 'M', 'L', 'XL', 'XXL'];

var products = [];

var form = document.getElementById('filterForm');
form.reset();
var list = document.getElementById('products');
var pagination = document.getElementById('pagination');
var count = document.getElementById('count');
var sort = document.getElementById('sort');
var shown = [];

function getChecked(name) {
  var result = [];
  form.querySelectorAll('input[name="' + name + '"]:checked').forEach(function (input) {
    result.push(input.value);
  });
  return result;
}

function hasSize(p, selected) {
  var a = sizes.indexOf(p.from);
  var b = sizes.indexOf(p.to);
  return selected.some(function (s) {
    var i = sizes.indexOf(s);
    return i >= a && i <= b;
  });
}

function plural(n) {
  var last = n % 10;
  if (n % 100 >= 11 && n % 100 <= 14) { return 'товарів'; }
  if (last === 1) { return 'товар'; }
  if (last >= 2 && last <= 4) { return 'товари'; }
  return 'товарів';
}

function applyFilters() {
  var categories = getChecked('Категорія');
  var seasons = getChecked('Сезон');
  var selectedSizes = getChecked('Розмір');
  var min = parseInt(document.getElementById('priceFrom').value, 10);
  var max = parseInt(document.getElementById('priceTo').value, 10);

  shown = products.filter(function (p) {
    if (categories.length && categories.indexOf(p.category) === -1) { return false; }
    if (seasons.length && seasons.indexOf(p.season) === -1) { return false; }
    if (selectedSizes.length && !hasSize(p, selectedSizes)) { return false; }
    if (!isNaN(min) && p.price < min) { return false; }
    if (!isNaN(max) && p.price > max) { return false; }
    return true;
  });

  if (sort.value === 'asc') {
    shown.sort(function (a, b) { return a.price - b.price; });
  } else if (sort.value === 'desc') {
    shown.sort(function (a, b) { return b.price - a.price; });
  }

  currentPage = 1;
  render();
}

function render() {
  var start = (currentPage - 1) * perPage;
  var html = '';

  shown.slice(start, start + perPage).forEach(function (p) {
    html += '<article class="card">' +
      '<img class="photo ph-card" src="' + (p.photo ? 'img/products/' + p.photo : 'img/placeholder.svg') + '" alt="' + p.name + '" title="' + p.name + '" loading="lazy">' +
      '<h3>' + p.name + '</h3>' +
      '<div class="card-footer"><p class="meta">від ' + p.price.toLocaleString('uk-UA') + ' грн • ' + p.from + '–' + p.to + '</p>' +
      '<a class="btn btn-outline" href="custom-order.html">Детальніше</a></div>' +
      '</article>';
  });

  if (!shown.length) {
    html = '<p class="empty">За обраними фільтрами нічого не знайдено.</p>';
  }

  list.innerHTML = html;
  count.textContent = 'Знайдено: ' + shown.length + ' ' + plural(shown.length);
  renderPagination();
}

function renderPagination() {
  var pages = Math.ceil(shown.length / perPage);
  var html = '';

  if (pages > 1) {
    if (currentPage > 1) {
      html += '<li><a href="#" data-page="' + (currentPage - 1) + '" aria-label="Попередня сторінка">‹</a></li>';
    }
    for (var i = 1; i <= pages; i++) {
      html += '<li><a href="#" data-page="' + i + '"' + (i === currentPage ? ' class="active" aria-current="page"' : '') + '>' + i + '</a></li>';
    }
    if (currentPage < pages) {
      html += '<li><a href="#" data-page="' + (currentPage + 1) + '" aria-label="Наступна сторінка">›</a></li>';
    }
  }

  pagination.innerHTML = html;
}

pagination.addEventListener('click', function (e) {
  var link = e.target.closest('a');
  if (!link) { return; }
  e.preventDefault();
  currentPage = parseInt(link.getAttribute('data-page'), 10);
  render();
  document.querySelector('.page-title').scrollIntoView({ behavior: 'smooth' });
});

form.addEventListener('submit', function (e) {
  e.preventDefault();
  applyFilters();
});
form.addEventListener('change', applyFilters);
form.addEventListener('input', function (e) {
  if (e.target.type === 'number') { applyFilters(); }
});
form.addEventListener('reset', function () {
  setTimeout(applyFilters, 0);
});
sort.addEventListener('change', applyFilters);

function loadProducts(url) {
  return fetch(url).then(function (response) {
    if (!response.ok) { throw new Error('Помилка завантаження'); }
    return response.json();
  });
}

loadProducts('api/products.php')
  .catch(function () { return loadProducts('data/products.json'); })
  .then(function (data) {
    products = data;
    applyFilters();
  })
  .catch(function () {
    count.textContent = '';
    list.innerHTML = '<p class="empty">Не вдалося завантажити каталог. Спробуйте пізніше.</p>';
  });
