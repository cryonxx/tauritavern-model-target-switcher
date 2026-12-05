/*
 * 模型目标快切
 * 输入框上方 QR 栏右侧的小按钮，点开切换预设、思考强度与 Connection Manager 的模型目标。
 */

(() => {
    const BAR = 'ttmt-bar';
    const CHIP = 'ttmt-chip';
    const MENU = 'ttmt-menu';
    const PICKER = 'ttmt-picker';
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
#${MENU} .ttmt-preset-row { display: flex; align-items: center; gap: 8px; padding: 3px 5px 7px; }
#${MENU} .ttmt-preset-row > .ttmt-head { flex: 0 0 auto; padding: 0; }
#${MENU} .ttmt-preset-btn {
    position: relative; flex: 1 1 auto; min-width: 0; width: 100%; height: 30px;
    display: flex; align-items: center; padding: 0 24px 0 9px; box-sizing: border-box;
    border: 1px solid rgba(0, 0, 0, .12); border-radius: 8px;
    background-color: rgba(255, 255, 255, .85); color: inherit;
    font-family: inherit; font-size: 12.5px; line-height: 1; text-align: left;
    cursor: pointer; -webkit-tap-highlight-color: transparent;
}
#${MENU} .ttmt-preset-btn > .ttmt-preset-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#${MENU} .ttmt-preset-btn > i {
    position: absolute; right: 10px; top: 50%; width: 6px; height: 6px;
    border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor;
    transform: translateY(-70%) rotate(45deg); opacity: .45; transition: transform .15s ease;
}
#${MENU} .ttmt-preset-btn.ttmt-open > i { transform: translateY(-30%) rotate(225deg); }
#${PICKER} {
    position: fixed; z-index: 30001; box-sizing: border-box;
    padding: 4px; border-radius: 10px; overflow-y: auto; overscroll-behavior: contain;
    background-color: rgba(250, 250, 252, .96); color: rgba(0, 0, 0, .88);
    box-shadow: rgba(0,0,0,.1) 0 0 0 .5px inset, rgba(255,255,255,.7) 0 1px 0 0 inset, rgba(0,0,0,.16) 0 10px 30px 0, rgba(0,0,0,.08) 0 4px 12px 0;
    -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px);
    font-size: 13px;
}
#${PICKER} .ttmt-pick {
    display: flex; align-items: center; gap: 7px; padding: 7px 9px; border-radius: 7px;
    cursor: pointer; word-break: break-all; -webkit-tap-highlight-color: transparent;
}
#${PICKER} .ttmt-pick:hover { background-color: rgba(116, 116, 128, .12); }
#${PICKER} .ttmt-pick.ttmt-current { font-weight: 600; background-color: rgba(116, 116, 128, .08); }
#${PICKER} .ttmt-pick > span { min-width: 0; }
#${PICKER} .ttmt-check { flex: 0 0 14px; width: 14px; opacity: 0; color: rgb(0, 98, 204); }
#${PICKER} .ttmt-pick.ttmt-current .ttmt-check { opacity: 1; }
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
body.dark #${MENU} .ttmt-preset-btn { border-color: rgba(255,255,255,.18); background-color: rgba(255,255,255,.08); }
body.dark #${PICKER} { background-color: rgba(32,32,38,.97); color: rgba(255,255,255,.92); }
body.dark #${PICKER} .ttmt-pick:hover { background-color: rgba(255,255,255,.1); }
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

    function presetLabel() {
        const sel = presetSelect();
        if (!sel || sel.selectedIndex < 0) return '';
        return sel.options[sel.selectedIndex].text.trim();
    }

    function syncChip() {
        const chip = document.getElementById(CHIP);
        if (!chip) return;

        const current = collect().find(i => i.value === currentValue());
        const text = current?.label ?? '模型目标';
        const label = chip.querySelector('.ttmt-chip-label');
        if (label && label.textContent !== text) label.textContent = text;

        const presetName = presetLabel();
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
    let pickerCleanup = null;
    let pickerBtn = null;

    function closePicker() {
        document.getElementById(PICKER)?.remove();
        if (pickerCleanup) {
            document.removeEventListener('pointerdown', pickerCleanup.outside, true);
            document.removeEventListener('keydown', pickerCleanup.key, true);
            window.removeEventListener('scroll', pickerCleanup.scroll, true);
            pickerCleanup = null;
        }
        if (pickerBtn) pickerBtn.classList.remove('ttmt-open');
        pickerBtn = null;
    }

    function closeMenu() {
        closePicker();
        document.getElementById(MENU)?.remove();
        if (cleanup) {
            document.removeEventListener('pointerdown', cleanup.outside, true);
            document.removeEventListener('keydown', cleanup.key, true);
            window.removeEventListener('resize', cleanup.viewport);
            cleanup = null;
        }
    }

    function placePicker(picker, btn) {
        const r = btn.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        const width = Math.min(Math.round(r.width), vw - 16);
        const below = vh - r.bottom - 8;
        const above = r.top - 8;
        const useBelow = below >= 140 || below >= above;
        picker.style.width = `${width}px`;
        picker.style.maxHeight = `${Math.max(96, Math.min(260, useBelow ? below : above))}px`;

        const h = picker.offsetHeight;
        const left = Math.min(Math.max(8, r.left), Math.max(8, vw - width - 8));
        const top = useBelow ? r.bottom + 4 : Math.max(8, r.top - h - 4);
        picker.style.left = `${Math.round(left)}px`;
        picker.style.top = `${Math.round(top)}px`;
    }

    function openPicker(btn) {
        closePicker();
        const items = presetOptions();
        if (!items.length) return;

        const picker = document.createElement('div');
        picker.id = PICKER;
        const cur = currentPresetValue();

        for (const item of items) {
            const row = document.createElement('div');
            row.className = 'ttmt-pick' + (item.value === cur ? ' ttmt-current' : '');
            row.dataset.value = item.value;

            const check = document.createElement('i');
            check.className = 'ttmt-check fa-solid fa-check';

            const text = document.createElement('span');
            text.textContent = item.label;

            row.append(check, text);
            row.addEventListener('click', (evt) => {
                evt.preventDefault();
                evt.stopPropagation();
                if (item.value !== currentPresetValue()) applyPreset(item.value);
                closePicker();
            });
            picker.append(row);
        }

        document.body.append(picker);
        placePicker(picker, btn);
        btn.classList.add('ttmt-open');
        pickerBtn = btn;

        const outside = (evt) => {
            const p = document.getElementById(PICKER);
            if (!p || p.contains(evt.target) || btn.contains(evt.target)) return;
            closePicker();
        };
        const key = (evt) => {
            if (evt.key !== 'Escape') return;
            evt.stopPropagation();
            closePicker();
        };
        // 跟随页面滚动重新定位，避免列表跑位
        const scroll = (evt) => {
            const p = document.getElementById(PICKER);
            if (!p || p.contains(evt.target)) return;
            placePicker(p, btn);
        };

        document.addEventListener('pointerdown', outside, true);
        document.addEventListener('keydown', key, true);
        window.addEventListener('scroll', scroll, true);
        pickerCleanup = { outside, key, scroll };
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
            const row = document.createElement('div');
            row.className = 'ttmt-preset-row';
            row.append(makeHead('预设'));

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ttmt-preset-btn';
            btn.title = presetLabel();

            const name = document.createElement('span');
            name.className = 'ttmt-preset-name';
            name.textContent = presetLabel();
            btn.append(name, document.createElement('i'));

            btn.addEventListener('click', (evt) => {
                evt.preventDefault();
                evt.stopPropagation();
                if (document.getElementById(PICKER)) closePicker();
                else openPicker(btn);
            });

            row.append(btn);
            menu.append(row);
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
                btn.dataset.value = item.value;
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
            const p = document.getElementById(PICKER);
            if (p && p.contains(evt.target)) return;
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
        syncMenu();
    }

    function syncMenu() {
        const menu = document.getElementById(MENU);
        if (!menu) return;

        const current = currentValue();
        for (const row of menu.querySelectorAll('.ttmt-item')) {
            row.classList.toggle('ttmt-current', row.dataset.value === current);
        }

        const effortCur = effortSelect()?.value;
        for (const btn of menu.querySelectorAll('.ttmt-effort')) {
            btn.classList.toggle('ttmt-on', btn.dataset.value === effortCur);
        }

        const label = presetLabel();
        const presetBtn = menu.querySelector('.ttmt-preset-btn');
        if (presetBtn) {
            const name = presetBtn.querySelector('.ttmt-preset-name');
            if (name && name.textContent !== label) name.textContent = label;
            if (presetBtn.title !== label) presetBtn.title = label;
        }

        const picker = document.getElementById(PICKER);
        if (picker) {
            const presetCur = currentPresetValue();
            for (const row of picker.querySelectorAll('.ttmt-pick')) {
                row.classList.toggle('ttmt-current', row.dataset.value === presetCur);
            }
        }
    }

    // 预设切换会异步应用整套参数，可能覆盖思考强度，需要延后重新同步
    function syncAfterPresetChange() {
        const run = () => {
            syncChip();
            syncMenu();
        };
        setTimeout(run, 80);
        setTimeout(run, 500);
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
