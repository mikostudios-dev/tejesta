(() => {
  if (customElements.get('legal-tabs-preview')) return;
  customElements.define('legal-tabs-preview', class extends HTMLElement {
    connectedCallback() {
      if (this.cleanup) this.cleanup();
      const nav = this.querySelector('.legal-tabs-preview__nav');
      const tabs = [...this.querySelectorAll('[data-legal-tab]')];
      const panels = [...this.querySelectorAll('[data-legal-panel]')];
      if (!nav || tabs.length !== 3 || panels.length !== 3) return;
      const activate = (index, focus = false) => {
        tabs.forEach((tab, i) => {
          tab.setAttribute('aria-selected', String(i === index));
          tab.tabIndex = i === index ? 0 : -1;
          panels[i].hidden = i !== index;
        });
        if (focus) tabs[index].focus();
      };
      const sync = () => {
        let id;
        try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ''; }
        const index = panels.findIndex(panel => panel.id === id || [...panel.querySelectorAll('[id]')].some(el => el.id === id));
        activate(index < 0 ? 0 : index);
        if (index >= 0 && panels[index].id !== id) {
          panels[index].querySelectorAll('[id]').forEach(el => { if (el.id === id) el.scrollIntoView(); });
        }
      };
      const select = (index) => {
        activate(index, true);
        const url = new URL(location.href);
        url.hash = panels[index].id;
        if (url.hash === location.hash) return;
        try { history.pushState(null, '', url); } catch { location.hash = panels[index].id; }
      };
      const click = event => {
        const tab = event.target.closest('[data-legal-tab]');
        const index = tabs.indexOf(tab);
        if (index < 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        select(index);
      };
      const closeDrawerForPolicyLink = event => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('header-drawer .menu-drawer__subscribe-nav a');
        if (!link || link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
        if (!panels.some(panel => link.hash === '#' + panel.id)) return;
        link.closest('header-drawer').querySelector('details[open] > summary')?.click();
      };
      const keydown = event => {
        const index = tabs.indexOf(event.target);
        if (index < 0) return;
        const previous = (index + tabs.length - 1) % tabs.length;
        const following = (index + 1) % tabs.length;
        const next = {
          ArrowRight: following,
          ArrowLeft: previous,
          Home: 0,
          End: tabs.length - 1,
        }[event.key];
        if (next !== undefined) { event.preventDefault(); select(next); }
        else if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); select(index); }
      };
      nav.setAttribute('role', 'tablist');
      nav.setAttribute('aria-orientation', 'horizontal');
      tabs.forEach((tab, index) => {
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', panels[index].id);
        panels[index].setAttribute('role', 'tabpanel');
        panels[index].tabIndex = 0;
      });
      document.addEventListener('click', closeDrawerForPolicyLink);
      nav.addEventListener('click', click);
      nav.addEventListener('keydown', keydown);
      window.addEventListener('hashchange', sync);
      window.addEventListener('popstate', sync);
      this.cleanup = () => {
        document.removeEventListener('click', closeDrawerForPolicyLink);
        nav.removeEventListener('click', click);
        nav.removeEventListener('keydown', keydown);
        window.removeEventListener('hashchange', sync);
        window.removeEventListener('popstate', sync);
      };
      this.setAttribute('data-enhanced', '');
      sync();
    }
    disconnectedCallback() { if (this.cleanup) this.cleanup(); }
  });
})();
