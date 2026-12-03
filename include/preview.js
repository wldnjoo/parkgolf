(() => {
  'use strict';

  function setupMenu() {
    const toggle = document.querySelector('.btnMenu');
    const close = document.querySelector('.btnMenuClose');
    const panel = document.getElementById('total_m_lay');
    const background = document.querySelectorAll('#skip_to_container, #hd_wrapper > .wrap, main, footer');

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
      panel.inert = !open;
      background.forEach(element => { element.inert = open; });
      close.hidden = !open;
      (open ? close : toggle).focus();
    }

    toggle.addEventListener('click', () => setOpen(true));
    close.addEventListener('click', () => setOpen(false));
    document.querySelector('.fix_bg').addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', event => {
      if (panel.inert) return;
      if (event.key === 'Escape') setOpen(false);
      if (event.key !== 'Tab') return;

      const first = panel.querySelector('a[href]');
      if (!event.shiftKey && document.activeElement === close) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        close.focus();
      }
    });

    const groups = [...panel.querySelectorAll('.has-sub > button')];
    groups.forEach((button, index) => {
      const list = button.nextElementSibling;
      list.id = 'mobile-submenu-' + (index + 1);
      button.setAttribute('aria-label', button.previousElementSibling.textContent.trim() + ' 하위 메뉴');
      button.setAttribute('aria-controls', list.id);
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => {
        const open = button.getAttribute('aria-expanded') === 'false';
        for (const group of groups) {
          const expanded = group === button && open;
          group.setAttribute('aria-expanded', String(expanded));
          group.parentElement.classList.toggle('open', expanded);
        }
      });
    });
  }

  function setupBreadcrumb() {
    const links = [...document.querySelectorAll('.depth02_tit > a')].filter(link => link.nextElementSibling?.matches('.depth02'));
    const lists = links.map(link => link.nextElementSibling);

    function showList(selected) {
      links.forEach((link, index) => {
        const open = index === selected;
        lists[index].hidden = !open;
        link.setAttribute('aria-expanded', String(open));
      });
    }

    links.forEach((link, index) => {
      const list = lists[index];
      list.id = 'breadcrumb-options-' + (index + 1);
      link.setAttribute('aria-controls', list.id);
      link.addEventListener('click', event => {
        event.preventDefault();
        showList(list.hidden ? index : -1);
      });
    });
    showList(-1);
    if (links.length) document.addEventListener('click', event => {
      if (!event.target.closest('.depth02_tit')) showList(-1);
    });
  }

  function renderResults(list, rows, emptyMessage = '검색 결과가 없습니다.') {
    list.replaceChildren(...rows);
    if (!rows.length) {
      const cell = list.insertRow().insertCell();
      cell.className = 'empty_table';
      cell.colSpan = list.closest('table').tHead?.rows[0]?.cells.length || 1;
      cell.textContent = emptyMessage;
    }
  }

  function setupStoreSearch() {
    const form = document.getElementById('store-search');
    if (!form) return;

    const requested = new URLSearchParams(location.search);
    const selected = new URLSearchParams();
    const groups = [...form.querySelectorAll('[data-store-filter]')].map(group => {
      const key = group.dataset.storeFilter;
      const options = [...group.querySelectorAll('a')].map(link => ({
        link,
        value: new URL(link.href).searchParams.get(key) || ''
      }));
      const value = requested.get(key);
      if (value && options.some(option => option.value === value)) selected.set(key, value);
      return {key, options};
    });

    for (const {key, options} of groups) {
      for (const {link, value} of options) {
        const active = value === (selected.get(key) || '');
        link.parentElement.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');

        const destination = new URLSearchParams(selected);
        if (value) destination.set(key, value);
        else destination.delete(key);
        link.href = destination.size ? 'store.html?' + destination : 'store.html';
      }
    }

    const list = document.querySelector('#bo_list tbody');
    const type = selected.get('type');
    const region = selected.get('region');
    const rows = [...list.rows].filter(row => row.querySelector('.td_subject') &&
      (!type || row.querySelector('.td_gubun').textContent.trim() === type) &&
      (!region || row.querySelector('.td_county').textContent.trim() === region));

    if (selected.size) {
      renderResults(list, rows, '게시물이 없습니다.');
      document.getElementById('store-filter-reset').hidden = false;
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      const query = form.elements.stx.value.trim().normalize().toLocaleLowerCase();
      if (!query) {
        renderResults(list, rows, '게시물이 없습니다.');
        return;
      }
      const field = form.elements.sfl.value === 'wr_3' ? '.td_address' : '.td_subject';
      const words = query.split(/\s+/);
      renderResults(list, rows.filter(row => {
        const text = row.querySelector(field).textContent.normalize().toLocaleLowerCase();
        return words.every(word => text.includes(word));
      }));
    });
  }

  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.matches('[data-preview-inquiry]')) {
      event.preventDefault();
      return;
    }
    if (!form.matches('[data-preview-search]')) return;
    event.preventDefault();

    const values = new FormData(form);
    const query = String(values.get('stx') || '').trim().normalize().toLocaleLowerCase();
    if (!query) {
      location.reload();
      return;
    }
    if (form.dataset.previewSearch === 'faq') {
      const empty = document.querySelector('#faq_wrap .empty_list');
      if (empty) empty.textContent = '검색 결과가 없습니다.';
      return;
    }
    const list = document.querySelector('#bo_list tbody');
    if (list) renderResults(list, []);
  });

  document.addEventListener('DOMContentLoaded', () => {
    setupMenu();
    setupBreadcrumb();
    setupStoreSearch();
    for (const map of document.querySelectorAll('[data-preview-map]')) {
      const address = map.dataset.previewMap.trim();
      if (!address) continue;
      const link = document.createElement('a');
      link.href = 'https://map.kakao.com/?q=' + encodeURIComponent(address);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = '카카오맵에서 위치 보기';
      map.classList.add('preview-map');
      map.append(link);
    }
  });
})();
