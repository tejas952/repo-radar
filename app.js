(function () {
  'use strict';
  var page = 1, total = 0, current = { query: '', language: '', sort: 'stars' };
  var $ = function (id) { return document.getElementById(id); };

  function headers() {
    var h = { Accept: 'application/vnd.github+json' };
    var token = localStorage.getItem('repodar.token');
    if (token) h.Authorization = 'Bearer ' + token;
    return h;
  }
  function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function fmt(n) { return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n); }

  function render(repos) {
    var box = $('results'); box.innerHTML = '';
    repos.forEach(function (r) {
      var card = document.createElement('div'); card.className = 'repo';
      var topics = (r.topics || []).slice(0, 6).map(function (t) { return '<span class="topic">' + escapeHtml(t) + '</span>'; }).join('');
      card.innerHTML =
        '<h2><a href="' + escapeHtml(r.html_url) + '" target="_blank" rel="noopener">' + escapeHtml(r.full_name) + '</a></h2>' +
        '<p>' + escapeHtml(r.description || 'No description provided.') + '</p>' +
        '<div class="meta"><span class="lang">● ' + escapeHtml(r.language || 'Unknown') + '</span>' +
        '<span>★ ' + fmt(r.stargazers_count) + '</span><span>⑂ ' + fmt(r.forks_count) + '</span>' +
        '<span>Updated ' + new Date(r.updated_at).toLocaleDateString() + '</span></div>' +
        (topics ? '<div class="topics">' + topics + '</div>' : '');
      box.appendChild(card);
    });
  }
  async function search(p) {
    page = p;
    var q = current.query + (current.language ? ' language:' + current.language : '');
    $('status').textContent = 'Searching…';
    var url = 'https://api.github.com/search/repositories?q=' + encodeURIComponent(q) +
      '&sort=' + current.sort + '&order=desc&per_page=10&page=' + page;
    try {
      var res = await fetch(url, { headers: headers() });
      var data = await res.json();
      if (!res.ok) {
        if (res.status === 403 && (data.message || '').indexOf('rate limit') !== -1) {
          throw new Error('GitHub rate limit reached. Add a token above or try again later.');
        }
        throw new Error(data.message || 'Request failed (' + res.status + ')');
      }
      total = Math.min(data.total_count, 1000);
      render(data.items);
      $('status').textContent = data.total_count.toLocaleString() + ' repositories found.';
      $('page-info').textContent = 'Page ' + page + ' of ' + Math.max(1, Math.ceil(total / 10));
      $('prev').disabled = page <= 1;
      $('next').disabled = page * 10 >= total;
    } catch (e) {
      $('status').textContent = e.message;
      $('results').innerHTML = '';
    }
  }
  $('search').addEventListener('submit', function (e) {
    e.preventDefault();
    current = { query: $('query').value.trim(), language: $('language').value, sort: $('sort').value };
    if (current.query) search(1);
  });
  ['language', 'sort'].forEach(function (id) {
    $(id).addEventListener('change', function () {
      current.language = $('language').value; current.sort = $('sort').value;
      if (current.query) search(1);
    });
  });
  $('prev').addEventListener('click', function () { if (page > 1) search(page - 1); });
  $('next').addEventListener('click', function () { if (page * 10 < total) search(page + 1); });
  $('save-token').addEventListener('click', function () {
    var value = $('token').value.trim();
    if (value) localStorage.setItem('repodar.token', value);
    $('token').value = ''; $('status').textContent = value ? 'Token saved for this browser.' : 'No token entered.';
  });
  $('clear-token').addEventListener('click', function () {
    localStorage.removeItem('repodar.token'); $('status').textContent = 'Token removed.';
  });
  $('token').value = '';
  search(1);
})();
