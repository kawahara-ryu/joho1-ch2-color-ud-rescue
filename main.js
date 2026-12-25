/**
 * ハムスター＆ちくわの8-bit色覚・UDレスキュー大作戦 (main.js)
 * Pure Vanilla JS / 合字なし / 生LaTeXなし / 防衛的DOM操作
 */
(() => {
    'use strict';

    const PASSCODE = '色と形と明度差で誰でも読めるUD神デザインハム';
    const sound = window.LegoSoundEngine ? new window.LegoSoundEngine() : null;

    const state = {
        screen: 'title',
        floor: 1,
        score: 0,
        vision: 'normal',
        guideOn: true,
        heroMood: 'normal',
        tick: 0,
        f1: { scene: 'door', checkedRealCud: false, checkedCvd: false, paletteFixed: false, shapeFixed: false, rescued: false },
        f2: { contrastOk: false, paperOk: false },
        f3: { mode: 'rgb', r: 255, g: 0, b: 120, c: 100, m: 100, y: 0, cmyChecked: false, yellowOk: false, whiteOk: false },
        f4: { answers: {}, order: {}, eliminated: {}, retryOnlyWrong: false, wrongIds: [] },
    };

    const QUIZZES = [
        {
            id: 1,
            conceptCard: {"img":"./card_cud_shapes.svg","title":"⭕ 1コマ図解：CUDは「青×橙＋形・記号」が最強！","caption":"色覚多様性や白黒印刷でも確実に伝わるデザインを選ぼう！"},
            tag: 'カラーユニバーサルデザイン',
            text: '多くの人に情報が正しく伝わるカラーユニバーサルデザイン（CUD）の考え方として最も適切なものはどれか。',
            opts: [
                '危険や安全の区別は赤と緑の色分けだけで統一して示す',
                '青と橙の配色に、形・記号・模様・文字も併せて用いる',
                '彩度の高い原色だけを大量に並べて視認性を高めていく',
                '白黒で印刷したときに同じ濃さになる配色だけを使う'
            ],
            ans: 1,
            exp: '色覚の多様性に配慮し、色だけでなく「形・記号・模様・文字」を併用するのがCUDの鉄則です。'
        },
        {
            id: 2,
            tag: 'UD 7原則と新紙幣（2025共テ模試根拠）',
            noShuffle: true,
            text: '表の2024年発行の紙幣の工夫のうち、主に「ユニバーサルデザイン（UD）」ではなく「偽造防止」を目的としたものはどれか。',
            opts: ['A：額面数字の拡大表示', 'B：指で触れる識別マーク', 'C：紫外線発光・パール', 'D：券種ごとの大きさの差'],
            ans: 2,
            exp: '偽造防止インキはセキュリティ目的であり、UDではありません（2025第二回共テ模試の定番引っかけ）。'
        },
        {
            id: 3,
            tag: '色の3属性（色相・彩度・明度）',
            text: '「赤・青・緑などの色合い」を表す色相に対し、「色の鮮やかさ」と「色の明るさ」をそれぞれ何というか。',
            opts: [
                '鮮やかさ＝彩度 / 明るさ＝明度',
                '鮮やかさ＝明度 / 明るさ＝彩度',
                '鮮やかさ＝色相 / 明るさ＝輝度',
                '鮮やかさ＝補色 / 明るさ＝類似'
            ],
            ans: 0,
            exp: '色相＝色合い、彩度＝鮮やかさ（低いと灰色に近づく）、明度＝明るさ（高いと白・低いと黒に近づく）。'
        },
        {
            id: 4,
            tag: '色相環（補色と類似色）',
            text: '色相環で「正反対（向かい合う位置）」にある色の組み合わせを何というか。またその視覚効果はどれか。',
            opts: [
                '類似色：全体に統一感が出て穏やかに調和する',
                '補色：互いを際立たせ、強いコントラストを生む',
                '無彩色：赤みが増して暖かい印象を与えやすくなる',
                '明度差：彩度が必ずゼロになり白黒へ変化する'
            ],
            ans: 1,
            exp: '向かい合う色が「補色」（最も目立つ）、隣り合う色が「類似色」（調和・統一感）です。'
        },
        {
            id: 5,
            tag: 'コントラスト比と白黒チェック',
            text: 'カラー画像を白黒（グレースケール）に変換して確認する最大の目的はどれか。',
            opts: [
                'ファイルサイズを3分の1以下まで圧縮できるか確認するため',
                '色ではなく明度差だけで見分けられるか点検するため',
                '彩度が上限値を超えている不要な画素を自動削除するため',
                '色相環における補色の配置を自動で入れ替えて調整するため'
            ],
            ans: 1,
            exp: '白黒にすると色相・彩度が消えて「明度差」だけが残るため、見分けにくさ（コントラスト不足）を一発で発見できます。'
        },
        {
            id: 6,
            conceptCard: {"img":"./card_rgb_cmy.jpg","title":"🔦 1コマ図解：光(RGB)は混ぜると白、絵具(CMY)は混ぜると黒！","caption":"光の三原色RGBを全部最大(255,255,255)にすると白になるよ！"},
            tag: 'RGB加法混色と24ビットフルカラー',
            text: '光の三原色 RGB で (R=255, G=255, B=0) を混ぜると何色になるか。また各色8ビット（256階調）の総色数はいくつか。',
            opts: [
                '黄色 ／ 約1,677万色（256の3乗）',
                '黒色 ／ 768色（256×3の合計値）',
                'マゼンタ ／ 約6.5万色（256の2乗）',
                'シアン ／ 256色（8ビットの階調）'
            ],
            ans: 0,
            exp: '光は加法混色で R+G＝黄色、R+G+B＝白。8ビット×3ch＝24ビットなので 256^3 ＝ 16,777,216色です。'
        }
    ];

    const toraModal = window.LegoUI ? window.LegoUI.createToraModal({
        modalId: 'modal-tora',
        title: '📘 虎の巻：UD・色の3属性・コントラスト・RGB/CMY',
        soundEngine: sound,
        tabs: [
            {
                label: '1. UDとCUD',
                html: `<svg viewBox="0 0 520 96" role="img" aria-label="CUD配色と記号併用図" style="width:100%;max-width:520px;height:auto;display:block;margin:4px auto 8px;background:#0B1224;border-radius:8px;">
                    <rect x="12" y="10" width="240" height="76" rx="8" fill="#1E293B" stroke="#EF4444" stroke-width="1.8"/>
                    <text x="132" y="29" font-size="11" font-weight="900" fill="#FCA5A5" text-anchor="middle">× 色だけ NG（赤×緑）</text>
                    <circle cx="88" cy="57" r="16" fill="#8B7A2C" stroke="#FFF" stroke-width="1.5"/>
                    <circle cx="176" cy="57" r="16" fill="#927428" stroke="#FFF" stroke-width="1.5"/>
                    <rect x="268" y="10" width="240" height="76" rx="8" fill="#052E16" stroke="#22C55E" stroke-width="1.8"/>
                    <text x="388" y="29" font-size="11" font-weight="900" fill="#86EFAC" text-anchor="middle">○ 青×橙＋形・記号・破線</text>
                    <circle cx="344" cy="57" r="16" fill="#0284C7" stroke="#FFF" stroke-width="1.5"/><text x="344" y="62" font-size="14" font-weight="900" fill="#FFF" text-anchor="middle">○</text>
                    <polygon points="432,41 448,71 416,71" fill="#EA580C" stroke="#FFF" stroke-width="1.5"/><text x="432" y="65" font-size="13" font-weight="900" fill="#FFF" text-anchor="middle">×</text>
                </svg>
                <table style="width:100%;border-collapse:collapse;font-size:0.78rem;margin-bottom:6px;">
                    <tr><th style="border:1px solid #475569;padding:4px;background:#1E293B;color:#FDE68A;">分類</th><th style="border:1px solid #475569;padding:4px;background:#1E293B;color:#FDE68A;">新紙幣の工夫例</th></tr>
                    <tr><td style="border:1px solid #475569;padding:4px;text-align:center;"><strong>UD</strong></td><td style="border:1px solid #475569;padding:4px;">大きな額面数字・凸凹識別マーク・券種サイズ差</td></tr>
                    <tr><td style="border:1px solid #475569;padding:4px;text-align:center;"><strong>偽造防止</strong></td><td style="border:1px solid #475569;padding:4px;">紫外線発光インキ・パールインキ（UDではない）</td></tr>
                </table>`
            },
            {
                label: '2. 色の3属性',
                html: `<svg viewBox="0 0 520 112" role="img" aria-label="色の3属性と補色類似色" style="width:100%;max-width:520px;height:auto;display:block;margin:4px auto 8px;background:#0B1224;border-radius:8px;">
                    <text x="14" y="25" font-size="11" font-weight="900" fill="#FDE68A">色相</text>
                    <rect x="52" y="11" width="44" height="19" fill="#EF4444"/><rect x="96" y="11" width="44" height="19" fill="#FACC15"/><rect x="140" y="11" width="44" height="19" fill="#22C55E"/><rect x="184" y="11" width="44" height="19" fill="#06B6D4"/><rect x="228" y="11" width="44" height="19" fill="#3B82F6"/><rect x="272" y="11" width="44" height="19" fill="#A855F7"/>
                    <text x="14" y="61" font-size="11" font-weight="900" fill="#FDE68A">彩度</text>
                    <rect x="52" y="47" width="66" height="19" fill="#94A3B8"/><rect x="118" y="47" width="66" height="19" fill="#B57575"/><rect x="184" y="47" width="66" height="19" fill="#DF4242"/><rect x="250" y="47" width="66" height="19" fill="#FF0000"/>
                    <text x="14" y="96" font-size="11" font-weight="900" fill="#FDE68A">明度</text>
                    <rect x="52" y="82" width="66" height="19" fill="#18181B"/><rect x="118" y="82" width="66" height="19" fill="#64748B"/><rect x="184" y="82" width="66" height="19" fill="#CBD5E1"/><rect x="250" y="82" width="66" height="19" fill="#FFFFFF"/>
                    <rect x="334" y="12" width="174" height="89" rx="8" fill="#1E293B" stroke="#22D3EE" stroke-width="1.5"/>
                    <circle cx="384" cy="56" r="28" fill="none" stroke="#94A3B8" stroke-width="6"/>
                    <circle cx="384" cy="28" r="6" fill="#EF4444"/><circle cx="384" cy="84" r="6" fill="#06B6D4"/>
                    <line x1="384" y1="34" x2="384" y2="78" stroke="#FFF" stroke-width="1.5" stroke-dasharray="3 2"/>
                    <text x="458" y="46" font-size="10.5" font-weight="900" fill="#FEF08A" text-anchor="middle">反対＝補色</text>
                    <text x="458" y="61" font-size="9.5" fill="#CBD5E1" text-anchor="middle">(強調・目立つ)</text>
                    <text x="458" y="81" font-size="10.5" font-weight="900" fill="#BAE6FD" text-anchor="middle">隣＝類似色</text>
                </svg><ul><li><strong>色相</strong>＝色合い / <strong>彩度</strong>＝鮮やかさ / <strong>明度</strong>＝明るさ（白黒チェックで明度差確認）。</li></ul>`
            },
            {
                label: '3. 対比＆RGB/CMY',
                html: `<svg viewBox="0 0 520 112" role="img" aria-label="RGB加法混色とCMY減法混色の対比図" style="width:100%;max-width:520px;height:auto;display:block;margin:4px auto 8px;background:#0B1224;border-radius:8px;">
                    <rect x="12" y="10" width="238" height="92" rx="8" fill="#000000" stroke="#38BDF8" stroke-width="1.5"/>
                    <text x="131" y="26" font-size="10.5" font-weight="900" fill="#BAE6FD" text-anchor="middle">光 RGB（加法混色：足すと白）</text>
                    <circle cx="131" cy="52" r="20" fill="#FF0000" fill-opacity="0.72"/><circle cx="115" cy="76" r="20" fill="#00FF00" fill-opacity="0.72"/><circle cx="147" cy="76" r="20" fill="#0000FF" fill-opacity="0.72"/>
                    <text x="131" y="69" font-size="9.5" font-weight="900" fill="#FFF" text-anchor="middle">白</text>
                    <rect x="270" y="10" width="238" height="92" rx="8" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.5"/>
                    <text x="389" y="26" font-size="10.5" font-weight="900" fill="#0F172A" text-anchor="middle">色 CMY（減法混色：混ぜると黒）</text>
                    <circle cx="389" cy="52" r="20" fill="#00FFFF" fill-opacity="0.7"/><circle cx="373" cy="76" r="20" fill="#FF00FF" fill-opacity="0.7"/><circle cx="405" cy="76" r="20" fill="#FFFF00" fill-opacity="0.7"/>
                    <text x="389" y="69" font-size="9.5" font-weight="900" fill="#0F172A" text-anchor="middle">黒</text>
                </svg><ul><li><strong>コントラスト比</strong>：WCAG AAは <code>4.5 : 1</code> 以上、AAAは <code>7.0 : 1</code> 以上。</li><li><strong>24ビットフルカラー</strong>：256×256×256＝<strong>16,777,216色</strong>。</li></ul>`
            }
        ]
    }) : null;

    function playSe(fn) {
        if (sound && typeof sound[fn] === 'function') sound[fn]();
    }

    function setHero(mood, msg, bannerText) {
        state.heroMood = mood;
        const moodMap = { normal: '😐 通常待機', doya: '✨ ドヤ救出', kyomu: '💧 虚無ショック', sleep: '💤 爆睡中' };
        const mEl = document.getElementById('hero-mood-label');
        const msgEl = document.getElementById('hero-msg');
        const bEl = document.getElementById('tower-banner');
        if (mEl) mEl.textContent = moodMap[mood] || '😐 通常';
        if (msgEl && msg) msgEl.textContent = msg;
        if (bEl && bannerText) bEl.textContent = bannerText;
        drawHero();
    }

    function getFloorCleared() {
        const f1 = state.f1.rescued;
        const f2 = state.f2.contrastOk && state.f2.paperOk;
        const f3 = state.f3.yellowOk && state.f3.whiteOk;
        const qOk = QUIZZES.filter(q => state.f4.answers[q.id] === q.ans).length;
        const f4 = qOk === QUIZZES.length;
        return { f1, f2, f3, f4, qOk, cnt: [f1, f2, f3, f4].filter(Boolean).length };
    }

    function updateHud() {
        const c = getFloorCleared();
        const rEl = document.getElementById('hud-rescue');
        const fEl = document.getElementById('hud-floor');
        const vEl = document.getElementById('hud-vision');
        const sEl = document.getElementById('hud-score');
        const vMap = { normal: 'C型(一般)', protan: 'P型(1型)', deutan: 'D型(2型)', gray: '白黒(明度)' };
        if (rEl) rEl.textContent = `${c.cnt} / 4`;
        if (fEl) fEl.textContent = state.screen === 'title' ? 'PRE' : (state.screen === 'clear' ? 'FIN' : `${state.floor}F`);
        if (vEl) vEl.textContent = vMap[state.vision] || 'C型(一般)';
        if (sEl) sEl.textContent = String(state.score).padStart(4, '0');

        const setPill = (pid, cid, ok, txtOk, txtWait) => {
            const p = document.getElementById(pid);
            const ch = document.getElementById(cid);
            if (p) { p.textContent = ok ? txtOk : txtWait; p.classList.toggle('done', ok); }
            if (ch) ch.textContent = ok ? '✓' : '';
        };
        setPill('pill-f1', 'chk-f1', c.f1, '救出済 ✓', '未救出');
        setPill('pill-f2', 'chk-f2', c.f2, '救出済 ✓', '未救出');
        setPill('pill-f3', 'chk-f3', c.f3, '救出済 ✓', '未救出');
        setPill('pill-f4', 'chk-f4', c.f4, `${c.qOk}/6 満点✓`, `${c.qOk}/6 正解`);
        updateGuides();
    }

    // ===== 動的STEPナビガイド =====
    function clearPulses() {
        document.querySelectorAll('.guide-pulse').forEach(el => el.classList.remove('guide-pulse'));
    }
    function pulseId(id) {
        const el = document.getElementById(id);
        if (el && state.guideOn) el.classList.add('guide-pulse');
    }
    function setGuide(f, step, text, done) {
        const bar = document.getElementById(`guide-f${f}`);
        const sEl = document.getElementById(`guide-step-${f}`);
        const tEl = document.getElementById(`guide-text-${f}`);
        if (bar) bar.style.display = state.guideOn ? 'block' : 'none';
        if (sEl) { sEl.textContent = step; sEl.classList.toggle('is-done', Boolean(done)); }
        if (tEl) tEl.textContent = text;
    }

    function updateGuides() {
        clearPulses();
        const tBtn = document.getElementById('btn-guide-toggle');
        if (tBtn) {
            tBtn.textContent = state.guideOn ? '🧭 ガイド: ON' : '🧭 ガイド: OFF';
            tBtn.classList.toggle('is-guide-on', state.guideOn);
        }

        // 1F
        if (!state.f1.checkedCvd) {
            setGuide(1, 'STEP 1 / 3', '👉 まず「🔴 P型(1型)」や「⬛ 白黒」を押して、赤緑が同化するのを体感しよう！', false);
            if (state.floor === 1) pulseId('btn-fix-palette');
            const pBtn = document.querySelector('.fc-toggle[data-cvd="protan"]');
            if (state.floor === 1 && state.guideOn && pBtn) {
                clearPulses();
                pBtn.classList.add('guide-pulse');
            }
        } else if (!state.f1.paletteFixed || !state.f1.shapeFixed) {
            setGuide(1, 'STEP 2 / 3', '👉 「🎨 青×橙」と「🔷 形・記号＋斜線」を両方押して安全化しよう！', false);
            if (state.floor === 1) {
                if (!state.f1.paletteFixed) pulseId('btn-fix-palette');
                if (!state.f1.shapeFixed) pulseId('btn-fix-shape');
            }
        } else if (!state.f1.rescued) {
            setGuide(1, 'STEP 3 / 3', '👉 どちらが安全か確認して、正しいドアをタップしよう！', false);
            if (state.floor === 1) pulseId('cud-stage');
        } else {
            setGuide(1, 'COMPLETE ✓', '🎉 1F救出完了！「▶ 2F（明度・コントラスト）へ」進もう！', true);
            if (state.floor === 1) pulseId('btn-next-f2');
        }

        // 2F
        if (!state.f2.contrastOk) {
            setGuide(2, 'STEP 1 / 2', '👉 スライダーか配色プリセットで 4.5:1 以上にして「🔍 看板テストを判定する！」を押そう！', false);
            if (state.floor === 2) pulseId('btn-test-sign');
        } else if (!state.f2.paperOk) {
            setGuide(2, 'STEP 2 / 2', '👉 下の新紙幣の問い（UDではないもの）に答えよう！', false);
            if (state.floor === 2) pulseId('f2-ud-quiz');
        } else {
            setGuide(2, 'COMPLETE ✓', '🎉 2F救出完了！「▶ 3F（3属性＆RGB）へ」進もう！', true);
            if (state.floor === 2) pulseId('btn-next-f3');
        }

        // 3F
        if (!state.f3.yellowOk) {
            setGuide(3, 'STEP 1 / 2', '👉 R=255 / G=255 / B=0 に合わせて「黄色」の光を作ろう！（右の0/255ボタンが便利）', false);
            if (state.floor === 3) pulseId('rgb-sliders');
        } else if (!state.f3.whiteOk) {
            setGuide(3, 'STEP 2 / 2', '👉 次は R=255 / G=255 / B=255 にして「白」の光を作ろう！', false);
            if (state.floor === 3) pulseId('rgb-sliders');
        } else {
            setGuide(3, 'COMPLETE ✓', '🎉 3F救出完了！「▶ 4F（共通テスト演習）へ」腕試ししよう！', true);
            if (state.floor === 3) pulseId('btn-next-f4');
        }
    }

    function toggleGuide() {
        playSe('playClick');
        state.guideOn = !state.guideOn;
        updateGuides();
    }

    function toggleHint(f) {
        playSe('playClick');
        const el = document.getElementById(`hint-body-${f}`);
        if (!el) return;
        el.style.display = (el.style.display === 'none' || !el.style.display) ? 'block' : 'none';
    }

    // ===== Canvas描画 =====
    function drawHero() {
        const cv = document.getElementById('hero-canvas');
        if (!cv || !window.LegoPixelWorld) return;
        const ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, cv.width, cv.height);
        window.LegoPixelWorld.drawSprite(ctx, 'ham', 0, 0, 4, state.tick, { mood: state.heroMood });
    }

    function drawTower() {
        const cv = document.getElementById('tower-canvas');
        if (!cv || !window.LegoPixelWorld) return;
        const ctx = cv.getContext('2d');
        const W = cv.width, H = cv.height;
        const c = getFloorCleared();
        const doneFlags = [c.f1, c.f2, c.f3, c.f4];
        const floorNames = ['1F CUD', '2F CONTRAST', '3F RGB', '4F EXAM'];

        ctx.fillStyle = '#0B1120';
        ctx.fillRect(0, 0, W, H);

        // 4階建てフロア描画（下=1F, 上=4F）
        for (let i = 0; i < 4; i++) {
            const fy = H - 14 - (i + 1) * 42;
            const isActive = (state.floor === i + 1);
            const isDone = doneFlags[i];
            ctx.fillStyle = isDone ? '#064E3B' : (isActive ? '#1E3A8A' : '#1E293B');
            ctx.fillRect(18, fy, W - 36, 36);
            ctx.strokeStyle = isDone ? '#22C55E' : (isActive ? '#FACC15' : '#475569');
            ctx.lineWidth = isActive ? 3 : 2;
            ctx.strokeRect(18, fy, W - 36, 36);

            ctx.fillStyle = isDone ? '#86EFAC' : '#FDE68A';
            ctx.font = 'bold 12px Consolas, sans-serif';
            ctx.fillText(floorNames[i] + (isDone ? ' [CLEAR]' : ''), 32, fy + 22);

            // 現在フロアにハムスター＆ちくわを配置
            if (isActive) {
                window.LegoPixelWorld.drawSprite(ctx, 'ham', W - 130, fy + 2, 2, state.tick, { mood: state.heroMood });
                window.LegoPixelWorld.drawSprite(ctx, 'chikuwa', W - 88, fy + 2, 2, state.tick, { mood: isDone ? 'doya' : 'sleep' });
            } else if (isDone) {
                window.LegoPixelWorld.drawSprite(ctx, 'tako', W - 78, fy + 2, 2, state.tick, { mood: 'doya' });
            }
        }
        window.LegoPixelWorld.drawSfcFrame(ctx, W, H, 8, 'network');
    }

    // ===== 画面遷移 =====
    function showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const el = document.getElementById(id);
        if (el) el.classList.add('active');
        state.screen = id.replace('screen-', '');
        window.scrollTo({ top: 0, behavior: 'instant' });
        updateHud();
    }
    function startGame() { playSe('playClick'); showScreen('screen-play'); jumpToFloor(state.floor || 1); }
    function startAndJump(f) { playSe('playClick'); showScreen('screen-play'); jumpToFloor(f); }
    function jumpToPlay() { playSe('playClick'); showScreen('screen-play'); drawTower(); drawHero(); }
    function restartTitle() { playSe('playClick'); showScreen('screen-title'); }
    function openTora() { if (toraModal) toraModal.open(); }
    function toggleAudio() {
        if (!sound) return;
        const btn = document.getElementById('btn-audio');
        const on = sound.toggleBgm(state.screen === 'title' ? 'title' : 'main', btn);
        if (btn) btn.textContent = on ? '🔊 音声ON' : '🔇 消音';
    }
    function jumpToFloor(f) {
        if (state.screen !== 'play') showScreen('screen-play');
        state.floor = f;
        document.querySelectorAll('.fl-tab').forEach(b => b.classList.toggle('active', Number(b.dataset.fl) === f));
        document.querySelectorAll('.floor-panel').forEach((p, idx) => p.classList.toggle('active', idx + 1 === f));
        drawTower();
        drawHero();
        if (f === 3) drawMixCanvas();
        updateHud();
    }

    // ===== 1F：CUD色覚（ドア／折れ線グラフ／路線図） =====
    function renderCudExtraScenes() {
        const gEl = document.getElementById('cud-scene-graph');
        const mEl = document.getElementById('cud-scene-map');
        const cA = state.f1.paletteFixed ? '#0284C7' : '#C23B22';
        const cB = state.f1.paletteFixed ? '#EA580C' : '#2D9A2E';
        const dashB = state.f1.shapeFixed ? 'stroke-dasharray="9 6"' : '';
        const markersA = state.f1.shapeFixed
            ? '<circle cx="80" cy="108" r="5" fill="#0284C7"/><circle cx="195" cy="76" r="5" fill="#0284C7"/><circle cx="310" cy="88" r="5" fill="#0284C7"/><circle cx="425" cy="40" r="5" fill="#0284C7"/>'
            : '';
        const markersB = state.f1.shapeFixed
            ? '<polygon points="80,62 86,74 74,74" fill="#EA580C"/><polygon points="195,94 201,106 189,106" fill="#EA580C"/><polygon points="310,48 316,60 304,60" fill="#EA580C"/><polygon points="425,84 431,96 419,96" fill="#EA580C"/>'
            : '';
        const legendA = state.f1.shapeFixed ? 'A班 (実線・●)' : 'A班 (色のみ)';
        const legendB = state.f1.shapeFixed ? 'B班 (破線・▲)' : 'B班 (色のみ)';

        if (gEl) {
            gEl.innerHTML = `<svg viewBox="0 0 520 168" role="img" aria-label="折れ線グラフのCUD比較">
                <text x="16" y="20" font-size="12" font-weight="900" fill="#0F172A">📈 売上推移グラフ（${state.f1.paletteFixed && state.f1.shapeFixed ? 'CUD改善済' : '色だけNG状態'}）</text>
                <rect x="276" y="6" width="234" height="22" rx="6" fill="#F1F5F9" stroke="#CBD5E1"/>
                <line x1="286" y1="17" x2="310" y2="17" stroke="${cA}" stroke-width="4"/>
                <text x="315" y="21" font-size="10.5" font-weight="800" fill="#0F172A">${legendA}</text>
                <line x1="396" y1="17" x2="420" y2="17" stroke="${cB}" stroke-width="4" ${dashB}/>
                <text x="425" y="21" font-size="10.5" font-weight="800" fill="#0F172A">${legendB}</text>
                <line x1="50" y1="36" x2="50" y2="138" stroke="#475569" stroke-width="2"/>
                <line x1="50" y1="138" x2="465" y2="138" stroke="#475569" stroke-width="2"/>
                <polyline points="80,116 195,86 310,98 425,50" fill="none" stroke="${cA}" stroke-width="4"/>
                <polyline points="80,78 195,110 310,64 425,100" fill="none" stroke="${cB}" stroke-width="4" ${dashB}/>
                ${state.f1.shapeFixed ? '<circle cx="80" cy="116" r="5" fill="#0284C7"/><circle cx="195" cy="86" r="5" fill="#0284C7"/><circle cx="310" cy="98" r="5" fill="#0284C7"/><circle cx="425" cy="50" r="5" fill="#0284C7"/>' : ''}
                ${state.f1.shapeFixed ? '<polygon points="80,72 86,84 74,84" fill="#EA580C"/><polygon points="195,104 201,116 189,116" fill="#EA580C"/><polygon points="310,58 316,70 304,70" fill="#EA580C"/><polygon points="425,94 431,106 419,106" fill="#EA580C"/>' : ''}
                <text x="80" y="156" font-size="11" fill="#334155" text-anchor="middle">4月</text>
                <text x="195" y="156" font-size="11" fill="#334155" text-anchor="middle">5月</text>
                <text x="310" y="156" font-size="11" fill="#334155" text-anchor="middle">6月</text>
                <text x="425" y="156" font-size="11" fill="#334155" text-anchor="middle">7月</text>
            </svg>`;
        }

        if (mEl) {
            const badge1 = state.f1.shapeFixed ? '<rect x="14" y="42" width="28" height="20" rx="5" fill="#0284C7"/><text x="28" y="56" font-size="11" font-weight="900" fill="#FFF" text-anchor="middle">B1</text>' : '';
            const badge2 = state.f1.shapeFixed ? '<rect x="14" y="96" width="28" height="20" rx="5" fill="#EA580C"/><text x="28" y="110" font-size="11" font-weight="900" fill="#FFF" text-anchor="middle">O2</text>' : '';
            const st2 = state.f1.shapeFixed
                ? '<polygon points="150,98 158,106 150,114 142,106" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/><polygon points="350,98 358,106 350,114 342,106" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>'
                : '<circle cx="150" cy="106" r="7" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/><circle cx="350" cy="106" r="7" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>';
            mEl.innerHTML = `<svg viewBox="0 0 520 144" role="img" aria-label="鉄道路線図のCUD比較">
                <text x="16" y="22" font-size="12" font-weight="900" fill="#0F172A">🚃 地下鉄路線図（${state.f1.paletteFixed && state.f1.shapeFixed ? '記号＆破線併用で誰でも識別OK' : '色だけNG状態'}）</text>
                ${badge1}${badge2}
                <line x1="50" y1="52" x2="465" y2="52" stroke="${cA}" stroke-width="7"/>
                <line x1="50" y1="106" x2="465" y2="106" stroke="${cB}" stroke-width="7" ${dashB}/>
                <circle cx="150" cy="52" r="7" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
                <circle cx="350" cy="52" r="7" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
                ${st2}
                <rect x="242" y="42" width="18" height="74" rx="9" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
                <text x="251" y="83" font-size="10" font-weight="900" fill="#0F172A" text-anchor="middle">乗</text>
                <text x="150" y="74" font-size="10.5" font-weight="800" fill="#0F172A" text-anchor="middle">ちくわ駅</text>
                <text x="350" y="74" font-size="10.5" font-weight="800" fill="#0F172A" text-anchor="middle">ハム丘駅</text>
                <text x="150" y="130" font-size="10.5" font-weight="800" fill="#0F172A" text-anchor="middle">おでん駅</text>
                <text x="350" y="130" font-size="10.5" font-weight="800" fill="#0F172A" text-anchor="middle">回し車駅</text>
            </svg>`;
        }
    }

    function setCudScene(sc) {
        playSe('playClick');
        state.f1.scene = sc;
        document.querySelectorAll('.scene-row .fc-mini-btn').forEach(b => b.classList.toggle('active', b.dataset.scene === sc));
        const dEl = document.getElementById('cud-scene-door');
        const gEl = document.getElementById('cud-scene-graph');
        const mEl = document.getElementById('cud-scene-map');
        if (dEl) dEl.style.display = sc === 'door' ? '' : 'none';
        if (gEl) gEl.style.display = sc === 'graph' ? 'block' : 'none';
        if (mEl) mEl.style.display = sc === 'map' ? 'block' : 'none';
        renderCudExtraScenes();
        if (sc !== 'door' && !state.f1.checkedRealCud) {
            state.f1.checkedRealCud = true;
            state.score += 50;
            setHero('kyomu', '「グラフも路線図も色だけに頼るとP型・白黒で全滅するハム！下のCUDツールで改善するハム！」', 'REAL CUD CHECK +50pt!');
            updateHud();
        }
    }

    function setVision(mode) {
        playSe('playClick');
        state.vision = mode;
        const stage = document.getElementById('cud-stage');
        if (stage) {
            stage.classList.remove('cvd-protan', 'cvd-deutan', 'cvd-gray');
            if (mode === 'protan') stage.classList.add('cvd-protan');
            if (mode === 'deutan') stage.classList.add('cvd-deutan');
            if (mode === 'gray') stage.classList.add('cvd-gray');
        }
        document.querySelectorAll('.fc-toggle[data-cvd]').forEach(b => b.classList.toggle('active', b.dataset.cvd === mode));
        if (mode !== 'normal') {
            state.f1.checkedCvd = true;
            setHero('kyomu', '「赤と緑がほぼ同じ色に見えるハム…！これじゃ色だけじゃ危険ハム！」', 'VISION FILTER ACTIVE!');
        }
        updateHud();
    }

    function applyCudFix(kind) {
        playSe('playLightOn');
        const safe = document.getElementById('door-safe');
        const trap = document.getElementById('door-trap');
        if (kind === 'palette') {
            state.f1.paletteFixed = true;
            if (safe) { safe.classList.remove('is-red-green-safe'); safe.classList.add('is-cud-safe'); }
            if (trap) { trap.classList.remove('is-red-green-trap'); trap.classList.add('is-cud-trap'); }
            const ss = document.getElementById('door-safe-sub');
            const ts = document.getElementById('door-trap-sub');
            if (ss) ss.textContent = 'CUD推奨：青系';
            if (ts) ts.textContent = 'CUD推奨：橙系';
            const btn = document.getElementById('btn-fix-palette');
            if (btn) btn.classList.add('is-done');
        } else {
            state.f1.shapeFixed = true;
            const si = document.getElementById('door-safe-icon');
            const ti = document.getElementById('door-trap-icon');
            if (si) si.textContent = '○';
            if (ti) ti.textContent = '×';
            if (trap) trap.classList.add('is-pattern-trap');
            const btn = document.getElementById('btn-fix-shape');
            if (btn) btn.classList.add('is-done');
        }
        if (state.f1.paletteFixed && state.f1.shapeFixed) {
            setHero('doya', '「青×橙＋○×記号＆斜線で白黒でも一発で見分けられるハム！安全ドアを押すハム！」', 'CUD FIX COMPLETE!');
        }
        renderCudExtraScenes();
        updateHud();
    }

    function tapDoor(which) {
        const fb = document.getElementById('fb-f1');
        if (!state.f1.paletteFixed || !state.f1.shapeFixed) {
            playSe('playHarisen');
            if (fb) { fb.className = 'feedback-line ng'; fb.textContent = '❌ まだ危険！先に「🎨 青×橙」と「🔷 形・記号＋斜線」を両方適用しよう！'; }
            setHero('kyomu', '「色だけのまま押すのは危ないハム…先に改善ツールを使うハム！」', 'FIX FIRST!');
            return;
        }
        if (which === 'safe') {
            if (!state.f1.rescued) { state.f1.rescued = true; state.score += 250; }
            playSe('playSuccess');
            if (fb) { fb.className = 'feedback-line ok'; fb.textContent = '⭕ 1F救出成功！色覚フィルタを切り替えても「○安全」が一目瞭然だね！'; }
            setHero('doya', '「誰にでも伝わるCUD神デザインだハム！2Fへ進むハム！」', '1F RESCUED!!');
        } else {
            playSe('playHarisen');
            if (fb) { fb.className = 'feedback-line ng'; fb.textContent = '❌ それは×落とし穴（危険）！○脱出ドアを選ぼう！'; }
        }
        drawTower();
        updateHud();
    }

    // ===== 2F：WCAG 2.1 相対輝度・コントラスト比計算 =====
    function grayLum(pct) {
        const v = Math.round((pct / 100) * 255);
        const s = v / 255;
        const lin = s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        return { v, hex: `rgb(${v},${v},${v})`, L: lin };
    }
    function calcRatio(L1, L2) {
        const hi = Math.max(L1, L2), lo = Math.min(L1, L2);
        return (hi + 0.05) / (lo + 0.05);
    }

    function updateContrastLab() {
        const bgP = Number(document.getElementById('sl-bg-lum')?.value ?? 92);
        const fgP = Number(document.getElementById('sl-fg-lum')?.value ?? 100);
        const bg = grayLum(bgP), fg = grayLum(fgP);
        const ratio = calcRatio(bg.L, fg.L);

        const bl = document.getElementById('bg-lum-lbl');
        const fl = document.getElementById('fg-lum-lbl');
        const sp = document.getElementById('sign-preview');
        const cv = document.getElementById('contrast-val');
        const cb = document.getElementById('contrast-badge');
        if (bl) bl.textContent = `${bgP}%`;
        if (fl) fl.textContent = `${fgP}%`;
        if (sp) { sp.style.background = bg.hex; sp.style.color = fg.hex; }
        if (cv) cv.textContent = `${ratio.toFixed(2)} : 1`;
        if (cb) {
            if (ratio >= 7) { cb.className = 'ratio-badge aaa'; cb.textContent = 'AAA（最高評価！）'; }
            else if (ratio >= 4.5) { cb.className = 'ratio-badge aa'; cb.textContent = 'AA（合格 4.5+）'; }
            else { cb.className = 'ratio-badge ng'; cb.textContent = 'NG（読みにくい）'; }
        }
        return ratio;
    }

    function setContrastPreset(bgP, fgP) {
        const bs = document.getElementById('sl-bg-lum');
        const fs = document.getElementById('sl-fg-lum');
        if (bs) bs.value = String(bgP);
        if (fs) fs.value = String(fgP);
        updateContrastLab();
        playSe('playClick');
    }

    function checkSignContrast() {
        const ratio = updateContrastLab();
        const fb = document.getElementById('fb-contrast');
        if (ratio >= 4.5) {
            if (!state.f2.contrastOk) { state.f2.contrastOk = true; state.score += 200; }
            playSe('playSuccess');
            if (fb) { fb.className = 'feedback-line ok'; fb.textContent = `⭕ 合格！コントラスト比 ${ratio.toFixed(2)} : 1（${ratio >= 7 ? 'AAA' : 'AA'}基準クリア）！`; }
            setHero('doya', '「クッキリ読める非常口になったハム！下の新紙幣UD問題も解くハム！」', 'CONTRAST OK!');
        } else {
            playSe('playHarisen');
            if (fb) { fb.className = 'feedback-line ng'; fb.textContent = `❌ 現在 ${ratio.toFixed(2)} : 1。4.5:1 以上になるよう明度差を広げよう！`; }
            setHero('kyomu', '「薄すぎて目がシパシパするハム…背景と文字の差を広げるハム！」', 'LOW CONTRAST!');
        }
        drawTower();
        updateHud();
    }

    function answerPaperUd(idx) {
        const fb = document.getElementById('fb-paper');
        if (idx === 2) {
            if (!state.f2.paperOk) { state.f2.paperOk = true; state.score += 200; }
            playSe('playSuccess');
            if (fb) { fb.className = 'feedback-line ok'; fb.textContent = '⭕ 正解！紫外線発光・パールインキは「偽造防止」目的であり、UDではありません！'; }
            setHero('doya', '「共テ模試の定番引っかけを撃破ハム！2F救出完了だハム！」', '2F RESCUED!!');
        } else {
            playSe('playHarisen');
            if (fb) { fb.className = 'feedback-line ng'; fb.textContent = '❌ それは高齢者や目の不自由な人にも役立つUDの工夫！偽造防止用の技術を選ぼう。'; }
        }
        drawTower();
        updateHud();
    }

    // ===== 3F：色の3属性＆RGB加法混色 =====
    function rgbToHsv(r, g, b) {
        const rn = r / 255, gn = g / 255, bn = b / 255;
        const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
        const d = max - min;
        let h = 0;
        if (d !== 0) {
            if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
            else if (max === gn) h = ((bn - rn) / d + 2) * 60;
            else h = ((rn - gn) / d + 4) * 60;
        }
        const s = max === 0 ? 0 : (d / max) * 100;
        const v = max * 100;
        return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
    }

    function drawRgbCanvas() {
        const cv = document.getElementById('rgb-canvas');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, W, H);

        // 光の三原色ベン図（screen合成で加法混色）
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const r = state.f3.r, g = state.f3.g, b = state.f3.b;
        const cx = W / 2, cy = H / 2 + 6;
        ctx.fillStyle = `rgb(${r},0,0)`;
        ctx.beginPath(); ctx.arc(cx, cy - 28, 52, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgb(0,${g},0)`;
        ctx.beginPath(); ctx.arc(cx - 34, cy + 20, 52, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgb(0,0,${b})`;
        ctx.beginPath(); ctx.arc(cx + 34, cy + 20, 52, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px Consolas, sans-serif';
        ctx.fillText(`R=${r}`, cx - 18, cy - 66);
        ctx.fillText(`G=${g}`, cx - 96, cy + 58);
        ctx.fillText(`B=${b}`, cx + 62, cy + 58);
    }

    function drawMixCanvas() {
        if (state.f3.mode === 'cmy') drawCmyCanvas();
        else drawRgbCanvas();
    }

    function drawCmyCanvas() {
        const cv = document.getElementById('rgb-canvas');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);

        // 色の三原色ベン図（multiply合成で減法混色）
        const c = state.f3.c, m = state.f3.m, y = state.f3.y;
        const cR = Math.round(255 - c * 2.55);
        const mG = Math.round(255 - m * 2.55);
        const yB = Math.round(255 - y * 2.55);
        const cx = W / 2, cy = H / 2 - 2;
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = `rgb(${cR},255,255)`;
        ctx.beginPath(); ctx.arc(cx, cy - 26, 48, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgb(255,${mG},255)`;
        ctx.beginPath(); ctx.arc(cx - 32, cy + 16, 48, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgb(255,255,${yB})`;
        ctx.beginPath(); ctx.arc(cx + 32, cy + 16, 48, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 12px Consolas, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`C=${c}%`, cx, cy - 58);
        ctx.fillText(`M=${m}%`, cx - 108, cy + 28);
        ctx.fillText(`Y=${y}%`, cx + 108, cy + 28);
        ctx.textAlign = 'left';
    }

    function updateCmyLab() {
        const c = Number(document.getElementById('sl-c')?.value ?? 100);
        const m = Number(document.getElementById('sl-m')?.value ?? 100);
        const y = Number(document.getElementById('sl-y')?.value ?? 0);
        state.f3.c = c; state.f3.m = m; state.f3.y = y;

        const r = Math.round(255 * (1 - c / 100));
        const g = Math.round(255 * (1 - m / 100));
        const b = Math.round(255 * (1 - y / 100));
        const hex = '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();

        if (document.getElementById('val-c')) document.getElementById('val-c').textContent = `${c}%`;
        if (document.getElementById('val-m')) document.getElementById('val-m').textContent = `${m}%`;
        if (document.getElementById('val-y')) document.getElementById('val-y').textContent = `${y}%`;
        if (document.getElementById('rgb-dec')) document.getElementById('rgb-dec').textContent = `CMY(${c}%, ${m}%, ${y}%)`;
        if (document.getElementById('rgb-hex')) document.getElementById('rgb-hex').textContent = hex;
        if (document.getElementById('rgb-hsv')) document.getElementById('rgb-hsv').textContent = '🖨️ 減法混色（インク・印刷）：C+M+Y=黒(K)に近づく！光(RGB)と真逆！';
        const sw = document.getElementById('rgb-swatch');
        const cs = document.getElementById('comp-swatch');
        if (sw) sw.style.background = `rgb(${r},${g},${b})`;
        if (cs) cs.style.background = `rgb(${255 - r},${255 - g},${255 - b})`;
        drawCmyCanvas();
    }

    function setCmyCh(ch, val) {
        const el = document.getElementById(`sl-${ch}`);
        if (el) el.value = String(val);
        playSe('playClick');
        updateCmyLab();
    }

    function setMixMode(mode) {
        playSe('playClick');
        state.f3.mode = mode === 'cmy' ? 'cmy' : 'rgb';
        document.getElementById('btn-mix-rgb')?.classList.toggle('active', state.f3.mode === 'rgb');
        document.getElementById('btn-mix-cmy')?.classList.toggle('active', state.f3.mode === 'cmy');
        document.getElementById('rgb-canvas-wrap')?.classList.toggle('is-cmy', state.f3.mode === 'cmy');
        const rSl = document.getElementById('rgb-sliders');
        const cSl = document.getElementById('cmy-sliders');
        if (rSl) rSl.style.display = state.f3.mode === 'rgb' ? '' : 'none';
        if (cSl) cSl.style.display = state.f3.mode === 'cmy' ? '' : 'none';
        if (state.f3.mode === 'cmy') {
            if (!state.f3.cmyChecked) {
                state.f3.cmyChecked = true;
                state.score += 50;
                const mc = document.getElementById('m-cmy');
                if (mc) mc.classList.add('done');
                setHero('doya', '「インクは混ぜるほど暗く黒になる減法混色ハム！画面(RGB)と真逆だハム！」', 'CMY BONUS +50pt!');
            }
            updateCmyLab();
        } else {
            updateRgbLab();
        }
        updateHud();
    }

    function updateRgbLab() {
        const r = Number(document.getElementById('sl-r')?.value ?? 255);
        const g = Number(document.getElementById('sl-g')?.value ?? 0);
        const b = Number(document.getElementById('sl-b')?.value ?? 120);
        state.f3.r = r; state.f3.g = g; state.f3.b = b;

        const hex = '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
        const hsv = rgbToHsv(r, g, b);
        const comp = `rgb(${255 - r},${255 - g},${255 - b})`;

        if (document.getElementById('val-r')) document.getElementById('val-r').textContent = String(r);
        if (document.getElementById('val-g')) document.getElementById('val-g').textContent = String(g);
        if (document.getElementById('val-b')) document.getElementById('val-b').textContent = String(b);
        if (document.getElementById('rgb-dec')) document.getElementById('rgb-dec').textContent = `RGB(${r}, ${g}, ${b})`;
        if (document.getElementById('rgb-hex')) document.getElementById('rgb-hex').textContent = hex;
        if (document.getElementById('rgb-hsv')) document.getElementById('rgb-hsv').textContent = `色相 H: ${hsv.h}° / 彩度 S: ${hsv.s}% / 明度 V: ${hsv.v}%`;
        const sw = document.getElementById('rgb-swatch');
        const cs = document.getElementById('comp-swatch');
        if (sw) sw.style.background = `rgb(${r},${g},${b})`;
        if (cs) cs.style.background = comp;

        drawRgbCanvas();

        const fb = document.getElementById('fb-f3');
        if (r === 255 && g === 255 && b === 0 && !state.f3.yellowOk) {
            state.f3.yellowOk = true;
            state.score += 150;
            playSe('playSuccess');
            if (fb) { fb.className = 'feedback-line ok'; fb.textContent = '⭕ ミッション①達成！赤(R)＋緑(G)の光で「黄色」ができた！次は白(255,255,255)を作ろう！'; }
            setHero('doya', '「光は足すほど明るくなるハム！次は3色全部255で白ハム！」', 'YELLOW CREATED!');
        }
        if (r === 255 && g === 255 && b === 255 && !state.f3.whiteOk) {
            state.f3.whiteOk = true;
            state.score += 150;
            playSe('playSuccess');
            if (fb) { fb.className = 'feedback-line ok'; fb.textContent = '⭕ ミッション②達成！3色全部最大で「白」が完成！加法混色マスター！'; }
            setHero('doya', '「3F救出完了ハム！いよいよ4Fの共通テスト実戦演習6問ハム！」', '3F RESCUED!!');
        }
        const my = document.getElementById('m-yellow');
        const mw = document.getElementById('m-white');
        if (my) my.classList.toggle('done', state.f3.yellowOk);
        if (mw) mw.classList.toggle('done', state.f3.whiteOk);
        drawTower();
        updateHud();
    }

    function setCh(ch, val) {
        const el = document.getElementById(`sl-${ch}`);
        if (el) el.value = String(val);
        playSe('playClick');
        updateRgbLab();
    }

    // ===== 4F：共通テスト演習 全6問インラインSVG図表 =====
    function buildQuizVisual(qid) {
        if (qid === 1) {
            return `
                <div class="mock-vis-wrap"><div class="mock-vis-cap">📊 図1：色覚多様性（CUD）と形・記号の併用比較</div><div class="mock-vis-svg-box"><svg viewBox="0 0 560 112" role="img" aria-label="CUD色覚比較と形併用図">
                    <rect x="12" y="10" width="256" height="92" rx="8" fill="#1E293B" stroke="#EF4444" stroke-width="2"/>
                    <text x="140" y="30" font-size="12" font-weight="900" fill="#FCA5A5" text-anchor="middle">× NG：色分けのみ（P型/D型）</text>
                    <circle cx="88" cy="64" r="22" fill="#8B7A2C" stroke="#FFFFFF" stroke-width="2"/>
                    <circle cx="192" cy="64" r="22" fill="#927428" stroke="#FFFFFF" stroke-width="2"/>
                    <text x="140" y="96" font-size="10.5" fill="#CBD5E1" text-anchor="middle">ほぼ同じ色に見えて判別困難</text>

                    <rect x="292" y="10" width="256" height="92" rx="8" fill="#052E16" stroke="#22C55E" stroke-width="2"/>
                    <text x="420" y="30" font-size="12" font-weight="900" fill="#86EFAC" text-anchor="middle">○ OK：青×橙＋形・記号併用</text>
                    <circle cx="368" cy="64" r="22" fill="#0284C7" stroke="#FFFFFF" stroke-width="2"/>
                    <text x="368" y="70" font-size="18" font-weight="900" fill="#FFFFFF" text-anchor="middle">○</text>
                    <polygon points="472,42 496,84 448,84" fill="#EA580C" stroke="#FFFFFF" stroke-width="2"/>
                    <text x="472" y="75" font-size="16" font-weight="900" fill="#FFFFFF" text-anchor="middle">×</text>
                    <text x="420" y="96" font-size="10.5" fill="#BBF7D0" text-anchor="middle">白黒印刷でも一目で見分けられる</text>
                </svg></div></div>`;
        }
        if (qid === 2) {
            return `
                <div class="mock-vis-wrap"><div class="mock-vis-cap">📋 表2：新紙幣の工夫と主なねらい</div><table class="mock-tbl">
                    <thead><tr><th>記号</th><th>新紙幣の工夫</th><th>主なねらい</th></tr></thead>
                    <tbody>
                        <tr><td><strong>A</strong></td><td>額面数字を大きく配置</td><td>視覚サポート</td></tr>
                        <tr><td><strong>B</strong></td><td>指で触れる識別マーク</td><td>触覚で判別</td></tr>
                        <tr><td><strong>C</strong></td><td>紫外線発光・パールインキ</td><td>？</td></tr>
                        <tr><td><strong>D</strong></td><td>券種ごとの大きさ差</td><td>手触りで判別</td></tr>
                    </tbody>
                </table></div>`;
        }
        if (qid === 3) {
            return `
                <div class="mock-vis-wrap"><div class="mock-vis-cap">📊 図3：色の3属性（色相・彩度・明度）</div><div class="mock-vis-svg-box"><svg viewBox="0 0 560 118" role="img" aria-label="色の3属性：色相・彩度・明度">
                    <text x="14" y="26" font-size="12" font-weight="900" fill="#FDE68A">色相</text>
                    <rect x="64" y="10" width="80" height="22" fill="#EF4444"/><rect x="144" y="10" width="80" height="22" fill="#FACC15"/>
                    <rect x="224" y="10" width="80" height="22" fill="#22C55E"/><rect x="304" y="10" width="80" height="22" fill="#06B6D4"/>
                    <rect x="384" y="10" width="80" height="22" fill="#3B82F6"/><rect x="464" y="10" width="80" height="22" fill="#A855F7"/>
                    <text x="14" y="64" font-size="12" font-weight="900" fill="#FDE68A">彩度</text>
                    <rect x="64" y="48" width="96" height="22" fill="#94A3B8"/><rect x="160" y="48" width="96" height="22" fill="#9F8E8E"/>
                    <rect x="256" y="48" width="96" height="22" fill="#C26A6A"/><rect x="352" y="48" width="96" height="22" fill="#E04040"/>
                    <rect x="448" y="48" width="96" height="22" fill="#FF0000"/>
                    <text x="14" y="102" font-size="12" font-weight="900" fill="#FDE68A">明度</text>
                    <rect x="64" y="86" width="96" height="22" fill="#18181B"/><rect x="160" y="86" width="96" height="22" fill="#52525B"/>
                    <rect x="256" y="86" width="96" height="22" fill="#A1A1AA"/><rect x="352" y="86" width="96" height="22" fill="#D4D4D8"/>
                    <rect x="448" y="86" width="96" height="22" fill="#FFFFFF"/>
                </svg></div></div>`;
        }
        if (qid === 4) {
            const cols = ['#EF4444','#F97316','#FACC15','#84CC16','#22C55E','#14B8A6','#06B6D4','#3B82F6','#6366F1','#A855F7','#EC4899','#F43F5E'];
            const nodes = cols.map((c, i) => {
                const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
                return `<circle cx="${(150 + Math.cos(a) * 48).toFixed(1)}" cy="${(68 + Math.sin(a) * 48).toFixed(1)}" r="10" fill="${c}" stroke="#FFF" stroke-width="1"/>`;
            }).join('');
            return `
                <div class="mock-vis-wrap"><div class="mock-vis-cap">📊 図4：12色相環と補色・類似色の関係</div><div class="mock-vis-svg-box"><svg viewBox="0 0 560 136" role="img" aria-label="12色相環と補色・類似色">
                    ${nodes}
                    <line x1="150" y1="28" x2="150" y2="108" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 3"/>
                    <text x="150" y="130" font-size="11" font-weight="900" fill="#FDE68A" text-anchor="middle">正反対 ＝ 補色</text>
                    <rect x="270" y="24" width="268" height="38" rx="8" fill="#1E293B" stroke="#FACC15" stroke-width="1.5"/>
                    <text x="404" y="48" font-size="12" font-weight="900" fill="#FEF08A" text-anchor="middle">向かい合う色 ＝ 補色（強調効果）</text>
                    <rect x="270" y="74" width="268" height="38" rx="8" fill="#1E293B" stroke="#22D3EE" stroke-width="1.5"/>
                    <text x="404" y="98" font-size="12" font-weight="900" fill="#BAE6FD" text-anchor="middle">隣り合う色 ＝ 類似色（統一感）</text>
                </svg></div></div>`;
        }
        if (qid === 5) {
            return `
                <div class="mock-vis-wrap"><div class="mock-vis-cap">📊 図5：白黒変換でのコントラスト比較</div><div class="mock-vis-svg-box"><svg viewBox="0 0 560 100" role="img" aria-label="白黒変換でのコントラスト比較">
                    <rect x="14" y="14" width="250" height="44" rx="8" fill="#E5E5E5" stroke="#FFF" stroke-width="2"/>
                    <text x="139" y="42" font-size="16" font-weight="900" fill="#FFFFFF" text-anchor="middle">非常口（1.2:1 NG）</text>
                    <text x="139" y="80" font-size="11" fill="#FCA5A5" text-anchor="middle">白黒でも明度差がほぼゼロ！</text>
                    <rect x="296" y="14" width="250" height="44" rx="8" fill="#1E1E1E" stroke="#FFF" stroke-width="2"/>
                    <text x="421" y="42" font-size="16" font-weight="900" fill="#F5F5F5" text-anchor="middle">非常口（15.4:1 AAA）</text>
                    <text x="421" y="80" font-size="11" fill="#86EFAC" text-anchor="middle">明度差が大きいからクッキリ読める！</text>
                </svg></div></div>`;
        }
        // Q6: RGB加法混色 + 24bit色数
        return `
            <div class="mock-vis-wrap"><div class="mock-vis-cap">📊 図6：光の三原色（RGB）と 24bit 色数</div><div class="mock-vis-svg-box"><svg viewBox="0 0 560 132" role="img" aria-label="光の三原色RGB加法混色と24ビット色数">
                <rect x="10" y="6" width="220" height="120" rx="8" fill="#000000" stroke="#475569"/>
                <circle cx="120" cy="46" r="30" fill="#FF0000" fill-opacity="0.72"/>
                <circle cx="96" cy="82" r="30" fill="#00FF00" fill-opacity="0.72"/>
                <circle cx="144" cy="82" r="30" fill="#0000FF" fill-opacity="0.72"/>
                <text x="90" y="62" font-size="10" font-weight="900" fill="#FEF08A">黄?</text>
                <text x="115" y="76" font-size="10" font-weight="900" fill="#FFFFFF">白</text>
                <rect x="252" y="20" width="292" height="92" rx="10" fill="#0A145A" stroke="#FACC15" stroke-width="2"/>
                <text x="398" y="48" font-size="13" font-weight="900" fill="#BAE6FD" text-anchor="middle">各色 8ビット（256階調）× 3色</text>
                <text x="398" y="76" font-size="15" font-weight="900" fill="#FACC15" text-anchor="middle">256 × 256 × 256 ＝ ?</text>
                <text x="398" y="100" font-size="11" fill="#86EFAC" text-anchor="middle">合計 24ビット（フルカラー）</text>
            </svg></div></div>`;
    }

    function shuffleArr(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function initQuizOrder() {
        const targets = QUIZZES.filter(q => !q.noShuffle);
        const slots = (window.LegoUI && typeof window.LegoUI.buildBalancedSlots === 'function')
            ? window.LegoUI.buildBalancedSlots(targets.length, 4)
            : targets.map((_, i) => i % 4);
        let tIdx = 0;
        QUIZZES.forEach(q => {
            if (q.noShuffle) { state.f4.order[q.id] = [0, 1, 2, 3]; return; }
            const targetSlot = slots[tIdx++];
            const dummies = shuffleArr([0, 1, 2, 3].filter(i => i !== q.ans));
            const disp = new Array(4);
            disp[targetSlot] = q.ans;
            let d = 0;
            for (let s = 0; s < 4; s++) {
                if (s !== targetSlot) disp[s] = dummies[d++];
            }
            state.f4.order[q.id] = disp;
        });
    }

    function toggleElim(qid, oid) {
        playSe('playClick');
        if (!state.f4.eliminated[qid]) state.f4.eliminated[qid] = new Set();
        const set = state.f4.eliminated[qid];
        if (set.has(oid)) set.delete(oid);
        else set.add(oid);
        renderQuizzes();
    }

    function renderQuizzes() {
        const area = document.getElementById('quiz-area');
        if (!area) return;
        const targets = state.f4.retryOnlyWrong
            ? QUIZZES.filter(q => state.f4.wrongIds.includes(q.id))
            : QUIZZES;

        area.innerHTML = targets.map(q => {
            const picked = state.f4.answers[q.id];
            const answered = typeof picked === 'number';
            const isOk = answered && picked === q.ans;
            const cls = answered ? (isOk ? 'quiz-card q-ok' : 'quiz-card q-ng') : 'quiz-card';
            const order = state.f4.order[q.id] || [0, 1, 2, 3];
            const elimSet = state.f4.eliminated[q.id] || new Set();
            const optsHtml = order.map((origIdx, dispIdx) => {
                let oc = 'quiz-opt';
                if (answered) {
                    if (origIdx === q.ans) oc += ' picked-ok';
                    else if (origIdx === picked && origIdx !== q.ans) oc += ' picked-ng';
                }
                const isElim = elimSet.has(origIdx);
                return `<div class="quiz-opt-row ${isElim ? 'is-eliminated' : ''}">
                    <button type="button" class="${oc}" data-qid="${q.id}" data-oid="${origIdx}">${dispIdx + 1}. ${q.opts[origIdx]}</button>
                    <button type="button" class="quiz-elim-btn ${isElim ? 'active' : ''}" data-qid="${q.id}" data-oid="${origIdx}" title="消去法（斜線を引く）" aria-label="選択肢${dispIdx + 1}を消去">✂️</button>
                </div>`;
            }).join('');
            const expHtml = answered ? `<div class="quiz-exp">${isOk ? '⭕ 正解！ ' : '❌ 不正解： '}${q.exp}</div>` : '';
            return `
                <article class="${cls}">
                    <div class="quiz-head"><span>Q${q.id}. ${q.tag}</span><span>${answered ? (isOk ? 'PASS' : 'MISS') : '未解答'}</span></div>
                    <p class="quiz-text">${q.text}</p>
                    <div class="quiz-visual">${buildQuizVisual(q.id)}</div>
                    <div class="quiz-opts">${optsHtml}</div>
                    ${expHtml}
                </article>`;
        }).join('');

        area.querySelectorAll('.quiz-opt').forEach(btn => {
            btn.addEventListener('click', () => {
                const qid = Number(btn.dataset.qid);
                const oid = Number(btn.dataset.oid);
                const q = QUIZZES.find(x => x.id === qid);
                if (!q) return;
                const firstTry = typeof state.f4.answers[qid] !== 'number';
                state.f4.answers[qid] = oid;
                if (oid === q.ans) {
                    if (firstTry) state.score += 150;
                    playSe('playSuccess');
                    setHero('doya', `「Q${qid} 正解ハム！UDマスターへの道ハム！」`, `Q${qid} CLEAR!`);
                } else {
                    playSe('playHarisen');
                    setHero('kyomu', `「Q${qid} 引っかかったハム…図を見て復習するハム！」`, `Q${qid} MISS!`);
                }
                renderQuizzes();
                drawTower();
                updateHud();
            });
        });
        area.querySelectorAll('.quiz-elim-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                toggleElim(Number(btn.dataset.qid), Number(btn.dataset.oid));
            });
        });

        const wrongIds = QUIZZES.filter(q => typeof state.f4.answers[q.id] === 'number' && state.f4.answers[q.id] !== q.ans).map(q => q.id);
        state.f4.wrongIds = wrongIds;
        const rBtn = document.getElementById('btn-retry-wrong');
        if (rBtn) rBtn.style.display = wrongIds.length > 0 ? 'inline-block' : 'none';
    }

    function retryWrongQuizzes() {
        playSe('playClick');
        state.f4.retryOnlyWrong = true;
        state.f4.wrongIds.forEach(id => { delete state.f4.answers[id]; });
        renderQuizzes();
    }

    // ===== クリア画面 =====
    function showClearScreen() {
        playSe('playFanfare');
        const c = getFloorCleared();
        const rank = (c.cnt === 4) ? 'SSS' : (c.cnt >= 2 ? 'SS' : 'S');
        const rb = document.getElementById('clear-rank-badge');
        if (rb) rb.textContent = `RANK: ${rank}`;
        const grid = document.getElementById('clear-stats-grid');
        if (grid) {
            grid.innerHTML = `
                <div class="cstat-card"><span>救出フロア</span><strong>${c.cnt} / 4 F</strong></div>
                <div class="cstat-card"><span>共通テスト演習</span><strong>${c.qOk} / ${QUIZZES.length} 問</strong></div>
                <div class="cstat-card"><span>総合スコア</span><strong>${state.score} pt</strong></div>`;
        }
        if (window.LegoUI && typeof window.LegoUI.mountPasscodeBox === 'function') {
            window.LegoUI.mountPasscodeBox('passcode-slot', PASSCODE, sound, {
                badges: rank === 'SSS' ? ['★', '👑'] : (rank === 'SS' ? ['★'] : []),
                badgeDefs: [
                    { icon: '★', label: '全フロア救出', earned: c.cnt === 4 },
                    { icon: '👑', label: '演習満点', earned: c.f4 }
                ],
                skipAutoStamp: true
            });
        }
        showScreen('screen-clear');
    }

    Object.assign(window, {
        startGame, startAndJump, jumpToPlay, jumpToFloor, restartTitle,
        toggleAudio, openTora, toggleGuide, toggleHint, setVision, setCudScene,
        applyCudFix, tapDoor, updateContrastLab, setContrastPreset,
        checkSignContrast, answerPaperUd, setMixMode, updateRgbLab, setCh,
        updateCmyLab, setCmyCh, retryWrongQuizzes, showClearScreen
    });

    document.querySelectorAll('.mood-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            playSe('playClick');
            setHero(btn.dataset.mood || 'normal');
        });
    });

    initQuizOrder();
    renderCudExtraScenes();
    updateContrastLab();
    updateRgbLab();
    renderQuizzes();
    drawHero();
    drawTower();
    updateHud();

    setInterval(() => {
        state.tick = (state.tick + 1) % 2;
        if (state.screen === 'play') {
            drawHero();
            drawTower();
        }
    }, 480);
})();
