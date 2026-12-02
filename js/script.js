// =========================================
// 1. 全88ヶ寺の正確なファイルパス一覧（実ファイル名完全一致）
// =========================================
const ALL_TEMPLE_FILES = [
    // 阿波（徳島県 1〜23）
    "Awa/01_ryozenji.html", "Awa/02_gokurakuji.html", "Awa/03_konsenji.html", "Awa/04_dainichiji.html",
    "Awa/05_jizouji.html", "Awa/06_anrakuji.html", "Awa/07_jyuurakuji.html", "Awa/08_kumadaniji.html",
    "Awa/09_hourinji.html", "Awa/10_kirihataji.html", "Awa/11_fujiidera.html", "Awa/12_shousanji.html",
    "Awa/13_dainichiji.html", "Awa/14_jorakuji.html", "Awa/15_kokubunji.html", "Awa/16_kanonji.html",
    "Awa/17_idoji.html", "Awa/18_onzanji.html", "Awa/19_tatsueji.html", "Awa/20_kakurinji.html",
    "Awa/21_tairyuji.html", "Awa/22_byoudouji.html", "Awa/23_yakuouji.html",

    // 土佐（高知県 24〜39）
    "Tosa/24_hotsumisakiji.html", "Tosa/25_shinshouji.html", "Tosa/26_kongouchouji.html", "Tosa/27_kounomineji.html",
    "Tosa/28_dainichiji.html", "Tosa/29_kokubunji.html", "Tosa/30_zenrakuji.html", "Tosa/31_tikurinji.html",
    "Tosa/32_zenjibuji.html", "Tosa/33_sekkeiji.html", "Tosa/34_tanemaji.html", "Tosa/35_kiyotakiji.html",
    "Tosa/36_shouryuji.html", "Tosa/37_iwamotoji.html", "Tosa/38_kongoufukuji.html", "Tosa/39_enkouji.html",

    // 伊予（愛媛県 40〜65）
    "Iyo/40_kanjizaiji.html", "Iyo/41_ryukouji.html", "Iyo/42_butsumokuji.html", "Iyo/43_meisekiji.html",
    "Iyo/44_daihouji.html", "Iyo/45_iwayaji.html", "Iyo/46_joururiji.html", "Iyo/47_yasakaji.html",
    "Iyo/48_sairinji.html", "Iyo/49_joudoji.html", "Iyo/50_hantaji.html", "Iyo/51_ishiteji.html",
    "Iyo/52_taisanji.html", "Iyo/53_enmyouji.html", "Iyo/54_enmeiji.html", "Iyo/55_nankoubou.html",
    "Iyo/56_taisanji.html", "Iyo/57_eifukuji.html", "Iyo/58_senyuji.html", "Iyo/59_kokubunji.html",
    "Iyo/60_yokomineji.html", "Iyo/61_kouonji.html", "Iyo/62_houjuji.html", "Iyo/63_kitijouji.html",
    "Iyo/64_maegamiji.html", "Iyo/65_sankakuji.html",

    // 讃岐（香川県 66〜88）
    "Sanuki/66_unpenji.html", "Sanuki/67_daikouji.html", "Sanuki/68_jinnein.html", "Sanuki/69_kannonji.html",
    "Sanuki/70_motoyamaji.html", "Sanuki/71_iyadaniji.html", "Sanuki/72_mandaraji.html", "Sanuki/73_shu_shakaji.html",
    "Sanuki/74_kouyamaji.html", "Sanuki/75_zentsuuji.html", "Sanuki/76_konzouji.html", "Sanuki/77_douryuuji.html",
    "Sanuki/78_goushouji.html", "Sanuki/79_tennouji.html", "Sanuki/80_kokubunji.html", "Sanuki/81_shiromineji.html",
    "Sanuki/82_negoroji.html", "Sanuki/83_ichinomiyaji.html", "Sanuki/84_yashimaji.html", "Sanuki/85_yakuriji.html",
    "Sanuki/86_sidoji.html", "Sanuki/87_nagaoji.html", "Sanuki/88_ookuboji.html"
];

let currentDetailFile = "";

// =========================================
// 2. 画面切り替え・HTML読み込み（背景テーマも連動）
// =========================================
function setPageTheme(themeClass) {
    // 鑑賞モード（zen-mode）は維持しつつ、ページ背景クラスだけ切り替える
    const isZen = document.body.classList.contains("zen-mode");
    document.body.className = themeClass;
    if (isZen) {
        document.body.classList.add("zen-mode");
    }
}

function hideAllScreens() {
    ["screen-home", "screen-list", "screen-detail"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
    });
}

function loadScreen(targetId, file) {
    fetch(file)
        .then(res => res.text())
        .then(html => {
            const target = document.getElementById(targetId);
            if (!target) return;

            target.innerHTML = html;
            hideAllScreens();
            target.style.display = "block";
            window.scrollTo({ top: 0, behavior: "instant" });

            // 画面に応じた背景クラスを body に適用
            if (targetId === "screen-detail") {
                setPageTheme("page-detail");
                currentDetailFile = file;
                injectPrevNextButtons(file);
            } else if (file === "manner.html") {
                setPageTheme("page-manner");
            } else if (targetId === "screen-list") {
                setPageTheme("page-list");
            }
        })
        .catch(err => console.error("読み込みエラー:", err));
}


// =========================================
// 3. 詳細画面用：「前の札所」「次の札所」ボタン自動生成
// =========================================
function injectPrevNextButtons(currentFile) {
    const backButtons = document.querySelector("#screen-detail .back-buttons");
    if (!backButtons || backButtons.querySelector(".btn-prev-temple")) return;

    const currentIndex = ALL_TEMPLE_FILES.indexOf(currentFile);
    if (currentIndex === -1) return;

    const prevFile = currentIndex > 0 ? ALL_TEMPLE_FILES[currentIndex - 1] : null;
    const nextFile = currentIndex < ALL_TEMPLE_FILES.length - 1 ? ALL_TEMPLE_FILES[currentIndex + 1] : null;

    const prevBtn = document.createElement("button");
    prevBtn.className = "btn-prev-temple";
    prevBtn.innerHTML = `‹ 前の札所<div class="label-en">Previous</div>`;
    if (prevFile) {
        prevBtn.addEventListener("click", () => loadScreen("screen-detail", prevFile));
    } else {
        prevBtn.disabled = true;
    }

    const nextBtn = document.createElement("button");
    nextBtn.className = "btn-next-temple";
    nextBtn.innerHTML = `次の札所 ›<div class="label-en">Next Temple</div>`;
    if (nextFile) {
        nextBtn.addEventListener("click", () => loadScreen("screen-detail", nextFile));
    } else {
        nextBtn.disabled = true;
    }

    // 「ホームに戻る」「一覧に戻る」の直前に2つのボタンを挿入（2×2グリッドになる）
    backButtons.prepend(prevBtn, nextBtn);
}

// =========================================
// 4. DOM読み込み後の各種イベント設定
// =========================================
document.addEventListener("DOMContentLoaded", () => {

    // ハンバーガーメニュー開閉（PC用）
    const menu = document.getElementById("menu");
    if (menu) {
        menu.addEventListener("click", () => {
            const menuContent = document.getElementById("menu-content");
            if (menuContent) {
                menuContent.style.display =
                    menuContent.style.display === "block" ? "none" : "block";
            }
            menu.classList.toggle("active");
        });
    }

    // 四国4県・参拝マナーの一覧読み込み
    const linkMap = {
        "link-tokushima": "icon/tokushima-icon.html",
        "link-kagawa": "icon/kagawa-icon.html",
        "link-ehime": "icon/ehime-icon.html",
        "link-kochi": "icon/kochi-icon.html",
        "link-manner": "manner.html"
    };

    Object.keys(linkMap).forEach(id => {
        document.querySelectorAll(`#${id}`).forEach(btn => {
            btn.addEventListener("click", () => {
                loadScreen("screen-list", linkMap[id]);
            });
        });
    });

    // 一覧 → 詳細（イベント委譲）
    document.addEventListener("click", (e) => {
        const icon = e.target.closest(".temple-wrapper");
        if (icon) {
            const file = icon.dataset.file;
            if (file) loadScreen("screen-detail", file);
        }
    });

    // ホームに戻る（イベント委譲）
    document.addEventListener("click", (e) => {
        const btnHome = e.target.closest(".btn-back-home");
        if (btnHome) {
            hideAllScreens();
            setPageTheme("page-home");
            document.getElementById("screen-home").style.display = "block";
            window.scrollTo({ top: 0, behavior: "instant" });
        }
    });

    // 一覧に戻る（県をまたいで移動した場合も、現在の札所の県一覧へ正しく戻る）
    document.addEventListener("click", (e) => {
        const btnList = e.target.closest(".btn-back-list");
        if (btnList) {
            const screenList = document.getElementById("screen-list");
            if (currentDetailFile.startsWith("Awa/")) {
                loadScreen("screen-list", "icon/tokushima-icon.html");
            } else if (currentDetailFile.startsWith("Tosa/")) {
                loadScreen("screen-list", "icon/kochi-icon.html");
            } else if (currentDetailFile.startsWith("Iyo/")) {
                loadScreen("screen-list", "icon/ehime-icon.html");
            } else if (currentDetailFile.startsWith("Sanuki/")) {
                loadScreen("screen-list", "icon/kagawa-icon.html");
            } else if (screenList && screenList.innerHTML.trim() !== "") {
                hideAllScreens();
                setPageTheme("page-list");
                screenList.style.display = "block";
            }
        }
    });


    // 地図モーダルを開く
    const showMapBtn = document.getElementById("show-map-btn");
    if (showMapBtn) {
        showMapBtn.addEventListener("click", () => {
            const modal = document.querySelector(".fullscreen-map");
            if (modal) {
                modal.style.display = "flex";
                document.body.style.overflow = "hidden";
            }
        });
    }

    // 地図モーダルを閉じる
    const closeMapBtn = document.getElementById("close-map-btn");
    if (closeMapBtn) {
        closeMapBtn.addEventListener("click", () => {
            const modal = document.querySelector(".fullscreen-map");
            if (modal) {
                modal.style.display = "none";
                document.body.style.overflow = "";
            }
        });
    }

    // トップ画面の鑑賞モード（タップでUIフェード切り替え）
    document.addEventListener("click", (e) => {
        const homeScreen = document.getElementById("screen-home");
        if (!homeScreen || homeScreen.style.display === "none") return;

        if (e.target.closest("button, a, .map-open-btn, .mobile-bottom-nav, .pc-nav, .mobile-header, .fullscreen-map")) {
            return;
        }

        document.body.classList.toggle("zen-mode");
    });

});

// =========================================
// 5. PWA：登録・更新検知＆自動リロード
// =========================================
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").then(reg => {
        reg.update();
    });

    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!refreshing) {
            refreshing = true;
            window.location.reload();
        }
    });
}
