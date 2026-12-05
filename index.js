/*
 * 模型目标快切
 * 输入框上方 QR 栏右侧的小按钮，点开切换预设、思考强度与 Connection Manager 的模型目标。
 */

(() => {
    const BAR = 'ttmt-bar';
    const CHIP = 'ttmt-chip';
    const MENU = 'ttmt-menu';
    const STYLE = 'ttmt-style';

    const CSS = `
#${BAR} { order: 20; width: 100%; display: flex; justify-content: flex-end; align-items: center; padding: 0 6px; box-sizing: border-box; }
#${CHIP} {
    display: inline-flex; align-items: center; gap: 6px;
    max-width: 82%; height: 30px; padding: 0 11px; box-sizing: border-box;
    border: 1px solid rgba(0, 0, 0, .10); border-radius: 15px;
    background-color: rgba(250, 250, 252, .78); color: rgba(0, 0, 0, .88);
    font-family: inherit; font-size: 12.5px; line-height: 1; cursor: pointer;
    -webkit-tap-highlight-color: transparent;
}
#${CHIP}:hover { background-color: rgba(255, 255, 255, .95); }
#${CHIP}.ttmt-inbar { margin-left: auto; align-self: center; max-width: calc(100% - 92px); }
#${CHIP} .ttmt-chip-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#${CHIP} .ttmt-chip-effort {
    flex: 0 0 auto; padding: 2px 5px; border-radius: 5px;
    background-color: rgba(116, 116, 128, .14); font-size: 10.5px; opacity: .85;
}
#${CHIP} .ttmt-chip-effort[hidden] { display: none; }
#${CHIP} .ttmt-caret { flex: 0 0 auto; opacity: .45; font-size: 10px; }
#${MENU} {
    position: fixed; z-index: 30000; box-sizing: border-box;
    width: min(320px, calc(100vw - 16px));
    max-height: min(52vh, 420px); overflow-y: auto; overscroll-behavior: contain;
    padding: 5px; border-radius: 14px;
    background-color: rgba(250, 250, 252, .94); color: rgba(0, 0, 0, .88);
    box-shadow: rgba(0,0,0,.1) 0 0 0 .5px inset, rgba(255,255,255,.7) 0 1px 0 0 inset, rgba(0,0,0,.18) 0 16px 44px 0, rgba(0,0,0,.1) 0 6px 18px 0;
    -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px);
    font-size: 14px;
}
#${MENU} .ttmt-head { padding: 6px 10px 4px; font-size: 11.5px; color: rgba(60, 60, 67, .55); }
#${MENU} .ttmt-item { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 9px; cursor: pointer; word-break: break-all; -webkit-tap-highlight-color: transparent; }
#${MENU} .ttmt-item:hover { background-color: rgba(116, 116, 128, .12); }
#${MENU} .ttmt-check { flex: 0 0 14px; width: 14px; opacity: 0; color: rgb(0, 98, 204); }
#${MENU} .ttmt-item.ttmt-current { font-weight: 600; background-color: rgba(116, 116, 128, .08); }
#${MENU} .ttmt-item.ttmt-current .ttmt-check { opacity: 1; }
#${MENU} .ttmt-efforts { display: flex; gap: 3px; padding: 0 5px 6px; }
#${MENU} .ttmt-effort {
    flex: 1 1 0; min-width: 0; padding: 7px 0; border-radius: 7px; text-align: center;
    background-color: rgba(116, 116, 128, .10); font-size: 11.5px; line-height: 1;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    cursor: pointer; -webkit-tap-highlight-color: transparent;
}
#${MENU} .ttmt-effort.ttmt-on { background-color: rgba(0, 98, 204, .14); color: rgb(0, 98, 204); font-weight: 600; }
#${MENU} .ttmt-sep { height: 1px; margin: 2px 8px 4px; background-color: rgba(60, 60, 67, .12); }
body.dark #${CHIP} { border-color: rgba(255,255,255,.16); background-color: rgba(44,44,50,.8); color: rgba(255,255,255,.9); }
body.dark #${CHIP} .ttmt-chip-effort { background-color: rgba(255,255,255,.14); }
body.dark #${MENU} { background-color: rgba(32,32,38,.95); color: rgba(255,255,255,.92); }
body.dark #${MENU} .ttmt-head { color: rgba(255,255,255,.55); }
body.dark #${MENU} .ttmt-item:hover { background-color: rgba(255,255,255,.1); }
body.dark #${MENU} .ttmt-effort { background-color: rgba(255,255,255,.08); }
body.dark #${MENU} .ttmt-effort.ttmt-on { background-color: rgba(10, 132, 255, .22); color: rgb(10, 132, 255); }
body.dark #${MENU} .ttmt-sep { background-color: rgba(255,255,255,.14); }
`;

    const EFFORT_ZH = {
        auto: '自动',
        min: '最低',
        low: '低',
        medium: '中',
        high: '高',
        xhigh: '极高',
        max: '最高',
    };

    const ctx = () => {
        try {
            return window.SillyTavern?.getContext?.() ?? null;
        } catch {
            return null;
        }
    };

    const realSelect = () => document.querySelector('#connection_profiles');
    const effortSelect = () => document.getElementById('openai_reasoning_effort');
    const presetSelect = () => document.getElementById('settings_preset_openai');

    const modelTargets = () => {
        const cm = ctx()?.extensionSettings?.connectionManager;
        return Array.isArray(cm?.modelTargets) ? cm.modelTargets : [];
    };

    const toast = (text) => {
        if (window.toastr?.info) window.toastr.info(text);
        else console.info('[模型目标快切]', text);
    };

    function collect() {
        const real = realSelect();
        if (!real) return [];
        const options = [...real.options];
        const items = [];
        for (const target of modelTargets()) {
            const wanted = `modelTarget:${target.id}`;
            const match = options.find(o => o.value === wanted)
                ?? options.find(o => o.textContent.trim() === String(target.name));
            if (!match) continue;
            items.push({ value: match.value, label: match.textContent.trim() });
        }
        return items;
    }

    function effortOptions() {
        const sel = effortSelect();
        if (!sel) return [];
        return [...sel.options].map(o => ({
            value: o.value,
            label: EFFORT_ZH[o.value] ?? o.textContent.trim(),
        }));
    }

    function presetOptions() {
        const sel = presetSelect();
        if (!sel) return [];
        return [...sel.options].map(o => ({ value: o.value, label: o.text.trim() }));
    }

    const effortLabel = (value) => EFFORT_ZH[value] ?? (value || '');
    const currentValue = () => realSelect()?.value ?? '';
    const currentPresetValue = () => presetSelect()?.value ?? '';

    function syncChip() {
        const chip = document.getElementById(CHIP);
        if (!chip) return;

        const current = collect().find(i => i.value === currentValue());
        const text = current?.label ?? '模型目标';
        const label = chip.querySelector('.ttmt-chip-label');
        if (label && label.textContent !== text) label.textContent = text;

        const presetSel = presetSelect();
        const presetName = presetSel?.selectedIndex >= 0 ? presetSel.options[presetSel.selectedIndex].text.trim() : '';
        const base = current ? `当前模型目标：${current.label}` : '选择模型目标';
        const title = presetName ? `${base}　预设：${presetName}` : base;
        if (chip.title !== title) chip.title = title;

        const effortSel = effortSelect();
        const badge = chip.querySelector('.ttmt-chip-effort');
        if (badge) {
            const show = Boolean(effortSel);
            if (badge.hidden !== !show) badge.hidden = !show;
            const effortText = show ? effortLabel(effortSel.value) : '';
            if (badge.textContent !== effortText) badge.textContent = effortText;
        }

        const opacity = current ? '' : '.75';
        if (chip.style.opacity !== opacity) chip.style.opacity = opacity;
    }

    function apply(value) {
        const real = realSelect();
        if (!real) {
            toast('先打开一次「API 连接」面板，再选模型目标');
            return;
        }
        const option = [...real.options].find(o => o.value === value);
        if (!option) return;
        real.value = value;
        real.dispatchEvent(new Event('change'));
    }

    function applyEffort(value) {
        const sel = effortSelect();
        if (!sel) return;
        sel.value = value;
        sel.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function applyPreset(value) {
        const sel = presetSelect();
        if (!sel) return;
        sel.value = value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
    }

    let cleanup = null;

    function closeMenu() {
        document.getElementById(MENU)?.remove();
        if (cleanup) {
            document.removeEventListener('pointerdown', cleanup.outside, true);
            document.removeEventListener('keydown', cleanup.key, true);
            window.removeEventListener('resize', cleanup.viewport);
            cleanup = null;
        }
    }

    function place(menu, chip) {
        const r = chip.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const mw = menu.offsetWidth;
        const mh = menu.offsetHeight;
        const left = Math.min(Math.max(8, r.right - mw), Math.max(8, vw - mw - 8));
        let top = r.top - mh - 8;
        if (top < 8) top = Math.min(r.bottom + 8, Math.max(8, vh - mh - 8));
        menu.style.left = `${Math.round(left)}px`;
        menu.style.top = `${Math.round(top)}px`;
    }

    function makeHead(text) {
        const head = document.createElement('div');
        head.className = 'ttmt-head';
        head.textContent = text;
        return head;
    }

    function makeSep() {
        const sep = document.createElement('div');
        sep.className = 'ttmt-sep';
        return sep;
    }

    function makeRow(value, label, isCurrent, onPick) {
        const row = document.createElement('div');
        row.className = 'ttmt-item' + (isCurrent ? ' ttmt-current' : '');
        row.dataset.value = value;

        const check = document.createElement('i');
        check.className = 'ttmt-check fa-solid fa-check';

        const text = document.createElement('span');
        text.textContent = label;

        row.append(check, text);
        row.addEventListener('click', (evt) => {
            evt.preventDefault();
            evt.stopPropagation();
            onPick(value);
            closeMenu();
            syncChip();
        });
        return row;
    }

    function openMenu() {
        closeMenu();
        const chip = document.getElementById(CHIP);
        if (!chip) return;

        const presets = presetOptions();
        const efforts = effortOptions();
        const targets = collect();
        const menu = document.createElement('div');
        menu.id = MENU;

        if (presets.length) {
            menu.append(makeHead(`预设（${presets.length}）`));
            const currentPreset = currentPresetValue();
            for (const item of presets) {
                menu.append(makeRow(item.value, item.label, item.value === currentPreset, (value) => {
                    if (value !== currentPresetValue()) applyPreset(value);
                }));
            }
            if (efforts.length || targets.length) menu.append(makeSep());
        }

        if (efforts.length) {
            menu.append(makeHead('思考强度'));
            const wrap = document.createElement('div');
            wrap.className = 'ttmt-efforts';

            const effortCur = effortSelect()?.value;
            for (const item of efforts) {
                const btn = document.createElement('div');
                btn.className = 'ttmt-effort' + (item.value === effortCur ? ' ttmt-on' : '');
                btn.textContent = item.label;
                btn.title = item.label;
                btn.addEventListener('click', (evt) => {
                    evt.preventDefault();
                    evt.stopPropagation();
                    applyEffort(item.value);
                    closeMenu();
                    syncChip();
                });
                wrap.append(btn);
            }
            menu.append(wrap);
            if (targets.length) menu.append(makeSep());
        }

        menu.append(makeHead(targets.length ? `模型目标（${targets.length}）` : '还没有模型目标'));
        const current = currentValue();
        for (const item of targets) {
            menu.append(makeRow(item.value, item.label, item.value === current, (value) => {
                if (value !== currentValue()) apply(value);
            }));
        }

        document.body.append(menu);
        place(menu, chip);

        // 不监听 scroll：输入框附近任何滚动都会误关
        const outside = (evt) => {
            const m = document.getElementById(MENU);
            if (!m || m.contains(evt.target) || chip.contains(evt.target)) return;
            closeMenu();
        };
        const key = (evt) => {
            if (evt.key !== 'Escape') return;
            evt.stopPropagation();
            closeMenu();
        };
        const viewport = () => closeMenu();

        document.addEventListener('pointerdown', outside, true);
        document.addEventListener('keydown', key, true);
        window.addEventListener('resize', viewport);
        cleanup = { outside, key, viewport };
    }

    function hostRow() {
        return document.querySelector('#send_form > #qr--bar > .qr--buttons')
            ?? document.querySelector('#send_form > #qr--bar');
    }

    function ownRow() {
        const existing = document.getElementById(BAR);
        if (existing) return existing;
        const sendForm = document.querySelector('#send_form');
        if (!sendForm) return null;
        const bar = document.createElement('div');
        bar.id = BAR;
        sendForm.append(bar);
        return bar;
    }

    function injectStyle() {
        if (document.getElementById(STYLE)) return;
        const style = document.createElement('style');
        style.id = STYLE;
        style.textContent = CSS;
        document.head.append(style);
    }

    function createChip() {
        const chip = document.createElement('button');
        chip.id = CHIP;
        chip.type = 'button';
        chip.innerHTML = '<span class="ttmt-chip-label"></span><span class="ttmt-chip-effort" hidden></span><i class="ttmt-caret fa-solid fa-chevron-up"></i>';
        chip.addEventListener('click', (evt) => {
            evt.preventDefault();
            evt.stopPropagation();
            if (document.getElementById(MENU)) closeMenu();
            else openMenu();
        });
        return chip;
    }

    function ensureChip() {
        injectStyle();

        const host = hostRow();
        const target = host ?? ownRow();
        if (!target) return;

        let chip = document.getElementById(CHIP);
        if (!chip) chip = createChip();
        if (chip.parentElement !== target) target.append(chip);

        const inBar = Boolean(host);
        if (chip.classList.contains('ttmt-inbar') !== inBar) chip.classList.toggle('ttmt-inbar', inBar);
        syncChip();
    }

    function onRealChange() {
        syncChip();
        const menu = document.getElementById(MENU);
        if (!menu) return;
        const current = currentValue();
        for (const row of menu.querySelectorAll('.ttmt-item')) {
            row.classList.toggle('ttmt-current', row.dataset.value === current);
        }
    }

    // 预设切换会异步应用整套参数，可能覆盖思考强度，需要延后重新同步
    function syncAfterPresetChange() {
        setTimeout(syncChip, 80);
        setTimeout(syncChip, 500);
    }

    let mo = null;
    let queued = false;

    // 只看直接子级：QR 栏增删、按钮被顶掉。不进 subtree，避开输入区的高频变化。
    function watch() {
        if (!mo) return;
        const form = document.querySelector('#send_form');
        if (form) mo.observe(form, { childList: true, subtree: false });
        const bar = document.querySelector('#qr--bar');
        if (bar) mo.observe(bar, { childList: true, subtree: false });
    }

    function schedule() {
        if (queued) return;
        queued = true;
        mo.disconnect();
        setTimeout(() => {
            queued = false;
            ensureChip();
            watch();
        }, 16);
    }

    function start() {
        mo = new MutationObserver(schedule);

        document.addEventListener('change', (evt) => {
            if (!(evt.target instanceof HTMLSelectElement)) return;
            if (evt.target.id === 'connection_profiles') onRealChange();
            else if (evt.target.id === 'settings_preset_openai') syncAfterPresetChange();
        }, true);

        // 用户在设置面板里改思考强度时，同步 chip 徽章
        document.addEventListener('input', (evt) => {
            if (evt.target instanceof HTMLSelectElement && evt.target.id === 'openai_reasoning_effort') syncChip();
        }, true);

        ensureChip();
        watch();

        // 宿主可能晚于扩展挂载 send_form，20 秒内补挂
        let tries = 0;
        const timer = setInterval(() => {
            tries++;
            if (!document.getElementById(CHIP)) ensureChip();
            watch();
            if (document.getElementById(CHIP) || tries > 40) clearInterval(timer);
        }, 500);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();
