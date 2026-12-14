/** Runs before paint (inlined in <head>) so there's no flash of the wrong theme. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=(t==='dark'?'dark':'light');}catch(e){document.documentElement.dataset.theme='light';}})();`;

