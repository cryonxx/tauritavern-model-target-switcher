/*
 * 模型目标快切 / Model Target Quick Switch
 *
 * 在输入框上方那一排（默认就是「柏宝书」那条 QR 栏）右侧加一个小按钮，
 * 和柏宝书并排；点开是贴着按钮的自定义菜单（不是原生 <select>，
 * 所以不会整屏弹出、也不会闪）。菜单只列 Connection Manager 的「模型目标」，
 * 不含连接配置和 <None>。选中即应用：给 #connection_profiles 赋值并派发 change，
 * 与手动在「API 连接」面板里选择完全同一条路径。
 * 找不到 QR 栏时（没装柏宝书之类）自动退回到自己的一行（order:20，紧跟输入框之上）。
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
body.dark #${CHIP} { border-color: rgba(255,255,255,.16); background-color: rgba(44,44,50,.8); color: rgba(255,255,255,.9); }
body.dark #${MENU} { background-color: rgba(32,32,38,.95); color: rgba(255,255,255,.92); }
body.dark #${MENU} .ttmt-head { color: rgba(255,255,255,.55); }
body.dark #${MENU} .ttmt-item:hover { background-color: rgba(255,255,255,.1); }
`;

    const ctx = () => {
        try {
            return window.SillyTavern?.getContext?.() ?? null;
        } catch {
            return null;
        }
    };

    const realSelect = () => document.querySelector('#connection_profiles');

    const modelTargets = () => {
        const cm = ctx()?.extensionSettings?.connectionManager;
        return Array.isArray(cm?.modelTargets) ? cm.modelTargets : [];
    };

    const toast = (text) => {
        if (window.toastr?.info) window.toastr.info(text);
        else console.info('[模型目标快切]', text);
    };

    /** 只取 #connection_profiles 里的模型目标选项 */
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

    const currentValue = () => realSelect()?.value ?? '';

    function syncChip() {
        const chip = document.getElementById(CHIP);
        if (!chip) return;
        const current = collect().find(i => i.value === currentValue());
        const label = chip.querySelector('.ttmt-chip-label');
        if (label) label.textContent = current?.label ?? '模型目标';
        chip.title = current ? `当前模型目标：${current.label}` : '选择模型目标';
        chip.style.opacity = current ? '' : '.75';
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

    // ---- 菜单 ----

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

    function openMenu() {
        closeMenu();
        const chip = document.getElementById(CHIP);
        if (!chip) return;

        const items = collect();
        const menu = document.createElement('div');
        menu.id = MENU;

        const head = document.createElement('div');
        head.className = 'ttmt-head';
        head.textContent = items.length ? `模型目标（${items.length}）` : '还没有模型目标';
        menu.append(head);

        const current = currentValue();
        for (const item of items) {
            const row = document.createElement('div');
            row.className = 'ttmt-item' + (item.value === current ? ' ttmt-current' : '');
            row.dataset.value = item.value;

            const check = document.createElement('i');
            check.className = 'ttmt-check fa-solid fa-check';

            const label = document.createElement('span');
            label.textContent = item.label;

            row.append(check, label);
            row.addEventListener('click', (evt) => {
                evt.preventDefault();
                evt.stopPropagation();
                if (item.value !== currentValue()) apply(item.value);
                closeMenu();
                syncChip();
            });
            menu.append(row);
        }

        document.body.append(menu);
        place(menu, chip);

        // 只认「点外面」和 Esc；不监听 scroll（输入框附近任何滚动都会误关）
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

    // ---- 按钮：优先和「柏宝书」那排并排 ----

    /** 输入框上方那排 QR 栏（柏宝书就在里面） */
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
        chip.innerHTML = '<span class="ttmt-chip-label"></span><i class="ttmt-caret fa-solid fa-chevron-up"></i>';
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

        chip.classList.toggle('ttmt-inbar', Boolean(host));
        syncChip();
    }

    function start() {
        ensureChip();

        realSelect()?.addEventListener('change', () => {
            syncChip();
            const menu = document.getElementById(MENU);
            if (!menu) return;
            const current = currentValue();
            for (const row of menu.querySelectorAll('.ttmt-item')) {
                row.classList.toggle('ttmt-current', row.dataset.value === current);
            }
        });

        // QR 栏或输入区被重建时，把按钮放回去
        const sendForm = document.querySelector('#send_form');
        if (sendForm) {
            new MutationObserver(() => ensureChip()).observe(sendForm, { childList: true, subtree: true });
        }

        // 启动时「API 连接」面板可能还没渲染出来
        if (!realSelect()) {
            let tries = 0;
            const timer = setInterval(() => {
                tries++;
                ensureChip();
                if (realSelect() || tries > 40) clearInterval(timer);
            }, 500);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();
