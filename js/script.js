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
    ["screen-home", "screen-list", "screen-search", "screen-detail"].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.style.setProperty("display", "none", "important");
        }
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
                restructureDetailCards(); // ← この1行を追加！
                injectPrevNextButtons(file);
            } else if (file === "manner.html") {
                setPageTheme("page-manner");
            } else if (targetId === "screen-list") {
                setPageTheme("page-list");
                injectTempleSearchBar(); // ← この1行を追加！
            }
        })
        .catch(err => console.error("読み込みエラー:", err));
}

// =========================================
// 詳細画面用：1画面収まりレイアウト＋詳細モーダル自動生成
// =========================================
function restructureDetailCards() {
    const detailContainer = document.getElementById("screen-detail");
    const oldCard = detailContainer ? detailContainer.querySelector(".temple-card") : null;
    if (!oldCard || detailContainer.querySelector(".detail-cards-wrapper")) return;

    const numberEl = oldCard.querySelector(".temple-number");
    const titleEl = oldCard.querySelector(".temple-title");
    const mapBtn = oldCard.querySelector(".map-button");
    const infoRows = Array.from(oldCard.querySelectorAll(".temple-info > p"));

    // 現在のファイルパスから県名・道場名を自動判定（パンくずリスト用）
    let prefLabel = "四国八十八ヶ所";
    let dojoLabel = "霊場めぐり";
    if (currentDetailFile.startsWith("Awa/")) {
        prefLabel = "徳島県";
        dojoLabel = "阿波・発心の道場";
    } else if (currentDetailFile.startsWith("Tosa/")) {
        prefLabel = "高知県";
        dojoLabel = "土佐・修行の道場";
    } else if (currentDetailFile.startsWith("Iyo/")) {
        prefLabel = "愛媛県";
        dojoLabel = "伊予・菩提の道場";
    } else if (currentDetailFile.startsWith("Sanuki/")) {
        prefLabel = "香川県";
        dojoLabel = "讃岐・涅槃の道場";
    }
    const templeNumText = numberEl ? numberEl.textContent.trim() : "";

    const worshipItems = [];
    const accessItems = [];

    infoRows.forEach(p => {
        const labelText = p.querySelector("span")?.textContent || "";
        if (labelText.includes("地図")) return;

        if (labelText.includes("宗派") || labelText.includes("御本尊") || labelText.includes("御朱印")) {
            worshipItems.push(p.outerHTML);
        } else {
            accessItems.push(p.outerHTML);
        }
    });

    // 御本尊の名前から「ご真言」を自動判定
    const honzonRow = infoRows.find(p => p.textContent.includes("御本尊："));
    // 変更後（確実に御本尊の日本語名だけを抜き出す）
    let honzonName = "";
    if (honzonRow) {
        const clone = honzonRow.cloneNode(true);
        clone.querySelectorAll("span").forEach(s => s.remove());
        honzonName = clone.textContent.trim();
    }
    const shingonInfo = getShingonByHonzon(honzonName);

    const wrapper = document.createElement("div");
    wrapper.className = "detail-cards-wrapper";
    wrapper.innerHTML = `
        <!-- 最上部：パンくずリスト（タップでホームや県一覧へ直接戻れる） -->
          <!-- 最上部：パンくずリスト（徳島県（阿波・発心の道場） › 一番札所） -->
        <nav class="detail-breadcrumb" aria-label="パンくずリスト">
            <button type="button" class="btn-back-list crumb-link">${prefLabel}（${dojoLabel}）</button>
            <span class="crumb-sep">›</span>
            <span class="crumb-current">${templeNumText}</span>
        </nav>

        <!-- カード1：お寺のタイトル＆Googleマップ直行ボタン -->
        <div class="detail-card-block hero-detail-card">
            ${numberEl ? numberEl.outerHTML : ""}
            ${titleEl ? titleEl.outerHTML : ""}
            ${mapBtn ? `<div class="hero-map-action">${mapBtn.outerHTML}</div>` : ""}
        </div>

        <!-- カード2：ここに現地の天気カードが自動挿入されます -->

                <!-- カード2.5：御本尊のご真言（自動判定） -->
        <div class="detail-card-block shingon-detail-card">
            <div class="shingon-head">
                <span class="shingon-label">御本尊ご真言</span>
                <span class="shingon-deity">${honzonName || "御本尊"}</span>
            </div>
            <p class="shingon-phrase">${shingonInfo.phrase}</p>
            <p class="shingon-en">${shingonInfo.romaji}</p>
        </div>


        <!-- カード3：詳細モーダルを開く2つのボタン -->
        <div class="detail-modal-triggers">
            <button type="button" class="detail-trigger-btn" data-detail-modal="modal-detail-worship">
                <span class="trigger-icon">📿</span>
                <div class="trigger-text">
                    <strong>信仰・御朱印</strong>
                    <span class="en">Worship &amp; Goshuin</span>
                </div>
                <span class="trigger-arrow">›</span>
            </button>

            <button type="button" class="detail-trigger-btn" data-detail-modal="modal-detail-access">
                <span class="trigger-icon">⛩️</span>
                <div class="trigger-text">
                    <strong>参拝・アクセス案内</strong>
                    <span class="en">Pilgrimage &amp; Access</span>
                </div>
                <span class="trigger-arrow">›</span>
            </button>
        </div>

        <!-- 詳細情報モーダル -->
        <div id="temple-detail-modal" class="manner-modal-overlay" style="display:none;">
            <div class="manner-modal-box">
                <div class="manner-modal-top">
                    <span id="temple-modal-badge" class="menu-badge gold">詳細案内</span>
                    <button type="button" class="js-close-temple-modal manner-modal-close">✕ 閉じる</button>
                </div>

                <div id="modal-detail-worship" class="temple-modal-section" style="display:none;">
                    <h3>信仰・御朱印 <span class="label-en">Worship &amp; Goshuin</span></h3>
                    <div class="detail-info-grid">
                        ${worshipItems.join("")}
                    </div>
                </div>

                <div id="modal-detail-access" class="temple-modal-section" style="display:none;">
                    <h3>参拝・アクセス案内 <span class="label-en">Pilgrimage &amp; Access Info</span></h3>
                    <div class="detail-info-list">
                        ${accessItems.join("")}
                    </div>
                </div>
            </div>
        </div>
    `;

    oldCard.replaceWith(wrapper);
    fetchTempleWeather(wrapper);
}

async function fetchTempleWeather(wrapper) {
    const addressP = Array.from(wrapper.querySelectorAll("p")).find(p =>
        p.textContent.includes("住所：")
    );
    if (!addressP) return;

    // 日本語の表示用地域名（例：徳島県鳴門市）
    const fullAddress = addressP.childNodes[1]?.textContent?.trim() || "";
    const displayLocation = fullAddress.match(/^(.+?[都道府県].+?[市区町村])/)?.[1] || "";

    // 英語住所（label-en）から市町村名（例：Naruto）または県名を抽出
    const enAddress = addressP.querySelector(".label-en")?.textContent || "";
    // マクロン（Ō, ū など）を通常のアルファベットに変換
    const normalizedEn = enAddress.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const cityMatchEn = normalizedEn.match(/([A-Za-z-]+)\s+(?:City|Town|Village)/i);
    const prefMatchEn = normalizedEn.match(/(Tokushima|Kochi|Ehime|Kagawa)/i);

    const searchQuery = cityMatchEn ? cityMatchEn[1] : (prefMatchEn ? prefMatchEn[1] : "");
    if (!searchQuery) return;

    const weatherCard = document.createElement("div");
    weatherCard.className = "detail-card-block weather-detail-card";
    weatherCard.innerHTML = `<p class="weather-loading">現地の天気を取得中...</p>`;
    const heroCard = wrapper.querySelector(".hero-detail-card");
    if (heroCard) {
        heroCard.after(weatherCard);
    }

    try {
        const geoHost = ["https://", "geocoding-api", ".open-meteo.com"].join("");
        const geoPath = "/v1/search?name=" + encodeURIComponent(searchQuery) + "&count=5&language=en&format=json";
        const geoRes = await fetch(geoHost + geoPath);
        const geoData = await geoRes.json();

        // 日本国内（JP）の結果を優先して取得
        const jpResult = geoData.results?.find(r => r.country_code === "JP") || geoData.results?.[0];
        if (!jpResult) {
            weatherCard.remove();
            return;
        }

        const { latitude, longitude } = jpResult;

        const apiHost = ["https://", "api", ".open-meteo.com"].join("");
        const apiPath = "/v1/forecast?latitude=" + latitude +
            "&longitude=" + longitude +
            "&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=1";
        const weatherRes = await fetch(apiHost + apiPath);
        const wData = await weatherRes.json();

        const currentTemp = Math.round(wData.current.temperature_2m);
        const maxTemp = Math.round(wData.daily.temperature_2m_max[0]);
        const minTemp = Math.round(wData.daily.temperature_2m_min[0]);
        const rainProb = wData.daily.precipitation_probability_max[0] ?? "--";
        const code = wData.current.weather_code;

        const info = getWeatherLabel(code);

        weatherCard.innerHTML = `
            <div class="weather-header-row">
                <h3 class="detail-section-heading" style="margin:0; border:none; padding:0;">
                    現地の天気${displayLocation ? `（${displayLocation}）` : ""} <span class="en">Local Weather</span>
                </h3>
            </div>
            <div class="weather-main-body">
                <div class="weather-now">
                    <span class="weather-emoji">${info.icon}</span>
                    <div>
                        <div class="weather-temp">${currentTemp}℃</div>
                        <div class="weather-desc">${info.label} / ${info.en}</div>
                    </div>
                </div>
                <div class="weather-sub-stats">
                    <div>最高 <strong>${maxTemp}℃</strong> / 最低 <strong>${minTemp}℃</strong></div>
                    <div>降水確率 <strong>${rainProb}%</strong></div>
                </div>
            </div>
        `;
    } catch (err) {
        console.error("天気取得エラー:", err);
        weatherCard.remove();
    }
}

// 天気コード（WMO）を日本語・英語・アイコンに変換
function getWeatherLabel(code) {
    if (code === 0) return { icon: "☀️", label: "快晴", en: "Clear" };
    if (code <= 3) return { icon: "⛅", label: "晴れ・曇り", en: "Partly Cloudy" };
    if (code <= 48) return { icon: "🌫️", label: "霧", en: "Fog" };
    if (code <= 67) return { icon: "🌧️", label: "雨", en: "Rain" };
    if (code <= 77) return { icon: "❄️", label: "雪", en: "Snow" };
    if (code <= 82) return { icon: "🌦️", label: "にわか雨", en: "Showers" };
    return { icon: "⛈️", label: "雷雨", en: "Thunderstorm" };
}

//=========================================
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
// 札所一覧画面用：検索バー自動挿入（番号・寺名・英語名対応）
// =========================================
function injectTempleSearchBar() {
    const gridWrapper = document.querySelector("#screen-list .temple-grid-wrapper");
    if (!gridWrapper || document.querySelector(".temple-search-box")) return;

    const searchBox = document.createElement("div");
    searchBox.className = "temple-search-box";
    searchBox.innerHTML = `
        <div class="temple-search-inner">
            <span class="search-icon">🔍</span>
            <input type="text" id="temple-search-input" placeholder="札所番号・寺名で検索（例：18 / 恩山寺）" autocomplete="off">
            <button type="button" id="temple-search-clear" class="search-clear-btn" style="display:none;">✕</button>
        </div>
        <p id="temple-search-empty" class="temple-search-empty" style="display:none;">一致する札所が見つかりませんでした</p>
    `;

    gridWrapper.prepend(searchBox);

    const input = document.getElementById("temple-search-input");
    const clearBtn = document.getElementById("temple-search-clear");
    const emptyMsg = document.getElementById("temple-search-empty");
    const cards = document.querySelectorAll("#screen-list .temple-wrapper");

    function filterTemples() {
        const keyword = input.value.trim().toLowerCase();
        clearBtn.style.display = keyword ? "block" : "none";

        let visibleCount = 0;
        cards.forEach(card => {
            // カード内の文字（霊山寺・一番札所・Ryōzenji・No.1）とファイル名（01_ryozenji）をまとめて検索対象にする
            const text = (card.textContent + " " + (card.dataset.file || "")).toLowerCase();
            if (!keyword || text.includes(keyword)) {
                card.style.display = "";
                visibleCount++;
            } else {
                card.style.display = "none";
            }
        });

        emptyMsg.style.display = visibleCount === 0 ? "block" : "none";
    }

    input.addEventListener("input", filterTemples);

    clearBtn.addEventListener("click", () => {
        input.value = "";
        filterTemples();
        input.focus();
    });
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
    // マナーページ：項目カードタップで詳細モーダルを開く（イベント委譲）
    document.addEventListener("click", (e) => {
        const card = e.target.closest(".manner-menu-card");
        if (card) {
            const targetId = card.dataset.modalTarget;
            const modal = document.getElementById("manner-detail-modal");
            const badge = card.querySelector(".menu-badge");
            const modalTag = document.getElementById("manner-modal-tag");

            if (modal && targetId) {
                // タップしたカードのバッジ（基本・作法・注意など）をモーダル上部にも反映
                if (badge && modalTag) {
                    modalTag.textContent = badge.textContent;
                    modalTag.className = badge.className;
                }
                // 一旦すべての詳細ブロックを隠してから対象だけ表示
                modal.querySelectorAll(".manner-modal-content").forEach(el => {
                    el.style.display = "none";
                });
                const targetContent = document.getElementById(targetId);
                if (targetContent) targetContent.style.display = "block";

                modal.style.display = "flex";
                const box = modal.querySelector(".manner-modal-box");
                if (box) box.scrollTop = 0;
            }
        }

        // モーダルの「✕ 閉じる」または背景の暗い部分をタップしたら閉じる
        if (e.target.closest(".js-close-manner-modal") || e.target.classList.contains("manner-modal-overlay")) {
            const modal = document.getElementById("manner-detail-modal");
            if (modal) modal.style.display = "none";
        }
    });

    // 札所詳細画面：ボタンタップで詳細モーダルを開く（イベント委譲）
    document.addEventListener("click", (e) => {
        const trigger = e.target.closest(".detail-trigger-btn");
        if (trigger) {
            const targetId = trigger.dataset.detailModal;
            const modal = document.getElementById("temple-detail-modal");
            const badge = document.getElementById("temple-modal-badge");

            if (modal && targetId) {
                if (badge) {
                    badge.textContent = targetId === "modal-detail-worship" ? "信仰・御朱印" : "参拝・アクセス";
                }
                modal.querySelectorAll(".temple-modal-section").forEach(sec => {
                    sec.style.display = "none";
                });
                const targetSec = document.getElementById(targetId);
                if (targetSec) targetSec.style.display = "block";

                modal.style.display = "flex";
                const box = modal.querySelector(".manner-modal-box");
                if (box) box.scrollTop = 0;
            }
        }

        // 変更後（背景の暗い部分タップでも閉じるように統一）
        if (e.target.closest(".js-close-temple-modal") || e.target.id === "temple-detail-modal") {
            const modal = document.getElementById("temple-detail-modal");
            if (modal) modal.style.display = "none";
        }
    });


    // 地図モーダルを開く（PCナビ・スマホ下部ナビの両方に対応）
    document.querySelectorAll(".js-open-map").forEach(btn => {
        btn.addEventListener("click", () => {
            const modal = document.querySelector(".fullscreen-map");
            if (modal) {
                modal.style.display = "flex";
                document.body.style.overflow = "hidden";
            }
        });
    });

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

    // 地図モーダル内の「4つの道場」カードタップで各県一覧へ移動
    document.querySelectorAll(".dojo-card").forEach(card => {
        card.addEventListener("click", () => {
            const pref = card.dataset.pref;
            const modal = document.querySelector(".fullscreen-map");
            if (modal) {
                modal.style.display = "none";
                document.body.style.overflow = "";
            }
            if (pref) {
                loadScreen("screen-list", `icon/${pref}-icon.html`);
            }
        });
    });
    // 全88ヶ寺 横断検索画面を開く（入力時のみ札所を表示）
    let cachedAllTemplesHTML = "";
    document.querySelectorAll(".js-open-search").forEach(btn => {
        btn.addEventListener("click", async () => {
            const searchScreen = document.getElementById("screen-search");
            if (!searchScreen) return;

            hideAllScreens();
            setPageTheme("page-list");
            searchScreen.style.display = "block";
            window.scrollTo({ top: 0, behavior: "instant" });

            // 初回のみ4県分のHTMLを裏で読み込んで88ヶ寺分のカードを抽出
            if (!cachedAllTemplesHTML) {
                const prefFiles = [
                    "icon/tokushima-icon.html",
                    "icon/kochi-icon.html",
                    "icon/ehime-icon.html",
                    "icon/kagawa-icon.html"
                ];
                try {
                    const htmls = await Promise.all(
                        prefFiles.map(file => fetch(file).then(res => res.text()))
                    );
                    const tempDiv = document.createElement("div");
                    tempDiv.innerHTML = htmls.join("");
                    const allCards = tempDiv.querySelectorAll(".temple-wrapper");
                    cachedAllTemplesHTML = Array.from(allCards).map(c => c.outerHTML).join("");
                } catch (err) {
                    console.error("88ヶ寺データの読み込みエラー:", err);
                }
            }

            // 画面を描画（最初はカードをすべて非表示にし、検索バーだけを表示）
            searchScreen.innerHTML = `
                <div class="global-search-page">
                    <div class="global-search-header">
                        <div>
                            <h2>札所検索</h2>
                            <span class="label-en">Search 88 Temples</span>
                        </div>
                             <button class="btn-back-home search-close-x" aria-label="閉じる">✕</button>
                    </div>

                    <div class="temple-search-box">
                        <div class="temple-search-inner">
                            <span class="search-icon">🔍</span>
                            <input type="text" id="global-temple-input" placeholder="番号・寺名を入力（例：1 / 霊山寺）" autocomplete="off">
                            <button type="button" id="global-search-clear" class="search-clear-btn" style="display:none;">✕</button>
                        </div>
                        <p id="global-search-msg" class="search-status-msg">
                            札所番号や寺名を入力すると、該当する札所が表示されます
                        </p>
                    </div>

                    <div class="temple-grid-wrapper" style="width:100%;">
                        <div class="temple-grid" id="global-search-results">
                            ${cachedAllTemplesHTML}
                        </div>
                    </div>
                </div>
            `;

            const input = document.getElementById("global-temple-input");
            const clearBtn = document.getElementById("global-search-clear");
            const statusMsg = document.getElementById("global-search-msg");
            const cards = searchScreen.querySelectorAll(".temple-wrapper");

            // 初期状態：すべての札所カードを非表示にする
            cards.forEach(card => card.style.display = "none");

            // 入力時のみ一致する札所を表示
            function runGlobalSearch() {
                const keyword = input.value.trim().toLowerCase();
                clearBtn.style.display = keyword ? "block" : "none";

                if (!keyword) {
                    cards.forEach(card => card.style.display = "none");
                    statusMsg.textContent = "札所番号や寺名を入力すると、該当する札所が表示されます";
                    statusMsg.style.display = "block";
                    return;
                }

                let hitCount = 0;
                cards.forEach(card => {
                    const text = (card.textContent + " " + (card.dataset.file || "")).toLowerCase();
                    if (text.includes(keyword)) {
                        card.style.display = "";
                        hitCount++;
                    } else {
                        card.style.display = "none";
                    }
                });

                if (hitCount === 0) {
                    statusMsg.textContent = "一致する札所が見つかりませんでした";
                    statusMsg.style.display = "block";
                } else {
                    statusMsg.style.display = "none";
                }
            }

            input.addEventListener("input", runGlobalSearch);
            clearBtn.addEventListener("click", () => {
                input.value = "";
                runGlobalSearch();
                input.focus();
            });
        });
    });

});

// =========================================
// 四国八十八ヶ所：御本尊名から「ご真言」を自動判定
// =========================================
function getShingonByHonzon(honzon) {
    if (honzon.includes("釈迦")) {
        return { phrase: "のうまく さんまんだ ぼだなん ばく", romaji: "Nōmaku sanmanda bodanan baku" };
    }
    if (honzon.includes("薬師")) {
        return { phrase: "おん ころころ せんだり まとうぎ そわか", romaji: "On korokoro sendari matōgi sowaka" };
    }
    if (honzon.includes("千手観音") || honzon.includes("千手千眼")) {
        return { phrase: "おん ばさら たらま きりく", romaji: "On basara tarama kiriku" };
    }
    if (honzon.includes("十一面観音")) {
        return { phrase: "おん まか きゃろにきゃ そわか", romaji: "On maka kyaronikya sowaka" };
    }
    if (honzon.includes("馬頭観音")) {
        return { phrase: "おん あみりと どはんば うん はった そわか", romaji: "On amirito dohanba un hatta sowaka" };
    }
    if (honzon.includes("如意輪観音")) {
        return { phrase: "おん はんどめい しんだまに じんばら うん", romaji: "On handomei shindamani jinbara un" };
    }
    if (honzon.includes("聖観音") || honzon.includes("観世音") || honzon.includes("観音")) {
        return { phrase: "おん あろりきゃ そわか", romaji: "On arorikya sowaka" };
    }
    if (honzon.includes("阿弥陀")) {
        return { phrase: "おん あみりた ていせい から うん", romaji: "On amirita teisei kara un" };
    }
    if (honzon.includes("大日")) {
        return { phrase: "おん あびらうんけん ばさらだどばん", romaji: "On abiraunken basaradadoban" };
    }
    if (honzon.includes("虚空蔵")) {
        return { phrase: "のうぼう あきゃしゃ きゃらばや おん ありきゃ まりぼり そわか", romaji: "Nōbō akyasha kyarabaya on arikya maribori sowaka" };
    }
    if (honzon.includes("地蔵")) {
        return { phrase: "おん かかかび さんまえい そわか", romaji: "On kakakabi sanmaei sowaka" };
    }
    if (honzon.includes("文殊")) {
        return { phrase: "おん あらはしゃのう", romaji: "On arahashanō" };
    }
    if (honzon.includes("普賢")) {
        return { phrase: "おん さんまや さとばん", romaji: "On sanmaya satoban" };
    }
    if (honzon.includes("不動")) {
        return { phrase: "のうまく さんまんだ ばさらだん せんだ まかろしゃだ そわたや うんたらた かんまん", romaji: "Nōmaku sanmanda basaradan senda makaroshada sowataya untarata kanman" };
    }
    if (honzon.includes("毘沙門")) {
        return { phrase: "おん べいしら まんだや そわか", romaji: "On beishira mandaya sowaka" };
    }
    // 万が一該当しない場合も大師宝号を表示
    return { phrase: "なむ だいし へんじょう こんごう", romaji: "Namu Daishi Henjō Kongō" };
}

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
