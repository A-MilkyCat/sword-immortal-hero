let chapters = [];
let currentChapterIndex = -1;
let lastScrollTop = 0;

// 初始化：自動尋找 chapter1.md ~ chapterN.md
async function init() {
    let i = 1;
    const tocList = document.getElementById('toc-list');
    
    while (true) {
        try {
            // 嘗試抓取 Markdown 檔案
            const response = await fetch(`chapter${i}.md`);
            if (!response.ok) break; // 若出現 404 (找不到檔案)，跳出迴圈
            
            const text = await response.text();
            
            // 簡單的正則表達式：抓取檔案中第一個 # 或 ## 開頭的文字作為目錄標題
            const titleMatch = text.match(/#+\s+(.*)/);
            const title = titleMatch ? titleMatch[1] : `第 ${i} 章`;

            chapters.push({ index: i, title: title, content: text });
            i++;
        } catch (error) {
            break;
        }
    }
    
    renderTOC();
}

// 渲染目錄
function renderTOC() {
    const tocList = document.getElementById('toc-list');
    tocList.innerHTML = '';
    
    if (chapters.length === 0) {
        tocList.innerHTML = '<li class="loading">找不到任何章節，請確認檔名為 chapter1.md</li>';
        return;
    }

    chapters.forEach((ch, idx) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.textContent = ch.title;
        a.onclick = () => loadChapter(idx);
        li.appendChild(a);
        tocList.appendChild(li);
    });
}

// 載入並顯示特定章節
function loadChapter(index) {
    if (index < 0 || index >= chapters.length) return;
    currentChapterIndex = index;
    
    const ch = chapters[index];
    // 將 Markdown 轉為 HTML
    document.getElementById('content').innerHTML = marked.parse(ch.content);
    
    // 切換顯示區塊
    document.getElementById('toc-container').style.display = 'none';
    document.getElementById('reader-container').style.display = 'block';
    
    // 隱藏頂部導航並回到頁首
    document.getElementById('top-nav').classList.remove('visible');
    window.scrollTo(0, 0);
    
    updateNavButtons();
}

// 返回目錄
function showTOC() {
    currentChapterIndex = -1;
    document.getElementById('toc-container').style.display = 'block';
    document.getElementById('reader-container').style.display = 'none';
    document.getElementById('top-nav').classList.remove('visible');
    window.scrollTo(0, 0);
}

function prevChapter() {
    if (currentChapterIndex > 0) loadChapter(currentChapterIndex - 1);
}

function nextChapter() {
    if (currentChapterIndex < chapters.length - 1) loadChapter(currentChapterIndex + 1);
}

// 更新上下章按鈕的可用狀態
function updateNavButtons() {
    const isFirst = currentChapterIndex === 0;
    const isLast = currentChapterIndex === chapters.length - 1;
    
    document.getElementById('top-prev-btn').disabled = isFirst;
    document.getElementById('bottom-prev-btn').disabled = isFirst;
    document.getElementById('top-next-btn').disabled = isLast;
    document.getElementById('bottom-next-btn').disabled = isLast;
}

// 監聽滾動事件：實作「往上滑顯示導航，往下滑隱藏」
window.addEventListener('scroll', () => {
    // 只有在閱讀頁面才啟用此功能
    if (currentChapterIndex === -1) return; 
    
    let currentScroll = window.pageYOffset || document.documentElement.scrollTop;
    const topNav = document.getElementById('top-nav');
    
    // 加上緩衝區(大於50px)避免頂部彈跳誤觸
    if (currentScroll > 50 && currentScroll < lastScrollTop) {
        // 使用者正在往上滑
        topNav.classList.add('visible');
    } else {
        // 使用者正在往下滑，或處於最頂部
        topNav.classList.remove('visible');
    }
    
    lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
}, false);

// 執行初始化
init();