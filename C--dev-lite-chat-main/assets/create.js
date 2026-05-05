document.addEventListener('DOMContentLoaded', () => {
    // --- 1. 독립 페이지 라우팅 ---
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    const sections = document.querySelectorAll('.content-section');

    function switchPage(target) {
        if (!target) return;
        const targetSection = document.getElementById(target);
        if (!targetSection) return;

        sidebarBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.target === target));
        sections.forEach(s => s.classList.toggle('active', s.id === target));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    sidebarBtns.forEach(btn => {
        btn.addEventListener('click', () => { window.location.hash = btn.dataset.target; });
    });

    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.replace('#', '');
        if (hash) switchPage(hash);
    });

    const initialHash = window.location.hash.replace('#', '');
    if (initialHash) switchPage(initialHash);
    else window.location.hash = 'basic';

    // --- 2. 로어북 서브 탭 & 데이터 관리 ---
    let activeSubTab = 'basic';
    const subTabBtns = document.querySelectorAll('.sub-tab-btn');
    const loreTypeTitle = document.getElementById('currentLoreTypeTitle');

    subTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            activeSubTab = btn.dataset.sub;
            subTabBtns.forEach(b => b.classList.toggle('active', b.dataset.sub === activeSubTab));
            if (loreTypeTitle) loreTypeTitle.textContent = activeSubTab === 'basic' ? '기본 로어북 목록' : '스토리 로어북 목록';
            renderLore();
        });
    });

    let loreData = Array.from({ length: 4 }, (_, i) => ({
        id: i + 1,
        type: i < 2 ? 'basic' : 'story',
        keyword: `${i < 2 ? '기본' : '스토리'} 키워드`,
        title: `상세 제목 예시`,
        content: `이곳은 설정 본문 영역입니다.`,
        prompts: [`sample_prompt`],
        category: '성격'
    }));

    let images = JSON.parse(localStorage.getItem('charImages')) || Array.from({ length: 4 }, (_, i) => ({
        id: i + 1,
        url: `https://picsum.photos/seed/luna${i + 1}/400/400`,
        label: `기본 이미지 ${i + 1}`,
        keywords: '샘플, 캐릭터',
        description: '이 이미지는 샘플 캐릭터 이미지입니다.',
        filter: 'none'
    }));

    const loreContainer = document.getElementById('loreItems');
    const imageGrid = document.getElementById('imageGrid');
    const loreCount = document.getElementById('loreCount');
    const imgCount = document.getElementById('imgCount');

    function renderLore(filter = '') {
        const query = filter.toLowerCase();
        const filtered = loreData.filter(item =>
            item.type === activeSubTab &&
            (item.keyword.toLowerCase().includes(query) || item.title.toLowerCase().includes(query))
        );

        if (loreCount) loreCount.textContent = filtered.length;
        if (!loreContainer) return;

        loreContainer.innerHTML = filtered.reverse().map(item => `
            <div class="lore-item" data-id="${item.id}" onclick="toggleLoreExpand(this)">
                <div class="checkbox-wrapper" onclick="event.stopPropagation()">
                    <input type="checkbox" class="lore-checkbox custom-checkbox" value="${item.id}">
                </div>
                <div class="lore-content">
                    <div class="lore-actions" onclick="event.stopPropagation()">
                        <button class="btn-sm btn-edit" onclick="editLore(${item.id})">편집</button>
                        <button class="btn-sm btn-delete" onclick="deleteLore(${item.id})">삭제</button>
                    </div>
                    <div style="font-weight: 800; font-size: 1.1rem; color: #fff;">${item.keyword}</div>
                    <div class="muted" style="font-size: 0.85rem;">상세 내용 및 프롬프트 확인</div>
                    
                    <div class="lore-detail-area">
                        <div class="detail-section">
                            <div class="detail-label"><span>📌 상세 제목</span> <span>${item.title.length}/20</span></div>
                            <div class="detail-content" style="font-weight: 700; color: var(--primary);">${item.title}</div>
                        </div>
                        <div class="detail-section">
                            <div class="detail-label"><span>📝 설정 내용</span> <span>${item.content.length}/650</span></div>
                            <div class="detail-content">${item.content}</div>
                        </div>
                        <div class="detail-section">
                            <div class="detail-label"><span>⚡ AI 프롬프트</span> <span>${item.prompts.length}/5</span></div>
                            <div class="prompt-list">
                                ${item.prompts.map(p => `<span class="prompt-chip">${p}</span>`).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    function renderImages() {
        if (imgCount) imgCount.textContent = images.length;
        if (!imageGrid) return;

        imageGrid.innerHTML = images.map(img => `
            <div class="image-card" data-id="${img.id}" onclick="openImageModal(${img.id})">
                <div class="img-actions" onclick="event.stopPropagation()">
                    <button class="btn-sm btn-delete" onclick="deleteImage(${img.id})">🗑️</button>
                </div>
                <div class="img-wrapper">
                    <img src="${img.url}" alt="${img.label}" style="filter: ${img.filter || 'none'}">
                </div>
                <div class="img-info">
                    <div class="img-label">${img.label}</div>
                    <div class="muted" style="font-size: 0.7rem;">${img.keywords || ''}</div>
                </div>
            </div>
        `).join('');
    }

    let currentEditingImgId = null;
    const imageModal = document.getElementById('imageModal');
    const modalImgPreview = document.getElementById('modalImgPreview');
    const modalImgLabel = document.getElementById('modalImgLabel');
    const modalImgKeywords = document.getElementById('modalImgKeywords');
    const modalImgDesc = document.getElementById('modalImgDesc');
    const filterBtns = document.querySelectorAll('.filter-btn');

    window.openImageModal = (id) => {
        const img = images.find(i => i.id === id);
        if (!img) return;
        currentEditingImgId = id;
        
        modalImgPreview.src = img.url;
        modalImgPreview.style.filter = img.filter || 'none';
        modalImgLabel.value = img.label || '';
        modalImgKeywords.value = img.keywords || '';
        modalImgDesc.value = img.description || '';

        // 필터 버튼 활성화 상태 업데이트
        filterBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === (img.filter || 'none')));

        imageModal.classList.add('active');
    };

    document.getElementById('closeImageModal')?.addEventListener('click', () => {
        imageModal.classList.remove('active');
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            modalImgPreview.style.filter = filter;
            filterBtns.forEach(b => b.classList.toggle('active', b === btn));
            
            // 실시간 반영을 위해 즉시 저장
            const img = images.find(i => i.id === currentEditingImgId);
            if (img) img.filter = filter;
        });
    });

    document.getElementById('saveImageDetails')?.addEventListener('click', () => {
        const img = images.find(i => i.id === currentEditingImgId);
        if (img) {
            img.label = modalImgLabel.value;
            img.keywords = modalImgKeywords.value;
            img.description = modalImgDesc.value;
            saveImages();
            renderImages();
        }
        imageModal.classList.remove('active');
    });

    document.getElementById('deleteImageBtn')?.addEventListener('click', () => {
        if (currentEditingImgId) {
            deleteImage(currentEditingImgId);
            imageModal.classList.remove('active');
        }
    });

    window.deleteImage = (id) => {
        if (confirm('이미지를 삭제하시겠습니까?')) {
            images = images.filter(img => img.id !== id);
            saveImages();
            renderImages();
        }
    };

    document.getElementById('clearAllImages')?.addEventListener('click', () => {
        if (confirm('모든 이미지를 삭제하시겠습니까?')) {
            images = [];
            saveImages();
            renderImages();
        }
    });

    function saveImages() {
        localStorage.setItem('charImages', JSON.stringify(images));
    }

    window.toggleLoreExpand = (el) => el.classList.toggle('expanded');

    // --- 3. 인라인 등록 패널 로직 (New) ---
    const addLoreBtn = document.getElementById('addLoreBtn');
    const loreAddPanel = document.getElementById('loreAddPanel');
    const cancelAddLore = document.getElementById('cancelAddLore');
    const confirmAddLore = document.getElementById('confirmAddLore');

    const newLoreKeyword = document.getElementById('newLoreKeyword');
    const newLoreTitle = document.getElementById('newLoreTitle');
    const newLoreContent = document.getElementById('newLoreContent');
    const newLorePrompts = document.getElementById('newLorePrompts');

    const addTitleCount = document.getElementById('addTitleCount');
    const addContentCount = document.getElementById('addContentCount');
    const addPromptCount = document.getElementById('addPromptCount');

    addLoreBtn?.addEventListener('click', () => {
        loreAddPanel.classList.add('active');
        addLoreBtn.style.display = 'none';
        newLoreKeyword.focus();
    });

    cancelAddLore?.addEventListener('click', () => {
        loreAddPanel.classList.remove('active');
        addLoreBtn.style.display = 'inline-flex';
        clearAddPanel();
    });

    function clearAddPanel() {
        newLoreKeyword.value = '';
        newLoreTitle.value = '';
        newLoreContent.value = '';
        newLorePrompts.value = '';
        updateCounters();
    }

    function updateCounters() {
        addTitleCount.textContent = `${newLoreTitle.value.length}/20`;
        addContentCount.textContent = `${newLoreContent.value.length}/650`;
        const prompts = newLorePrompts.value.split(',').filter(p => p.trim()).length;
        addPromptCount.textContent = `${prompts}/5`;
        
        // 제한 시각화
        addTitleCount.style.color = newLoreTitle.value.length > 20 ? 'var(--danger)' : 'var(--muted)';
        addContentCount.style.color = newLoreContent.value.length > 650 ? 'var(--danger)' : 'var(--muted)';
        addPromptCount.style.color = prompts > 5 ? 'var(--danger)' : 'var(--muted)';
    }

    [newLoreTitle, newLoreContent, newLorePrompts].forEach(input => {
        input?.addEventListener('input', updateCounters);
    });

    confirmAddLore?.addEventListener('click', () => {
        if (!newLoreKeyword.value.trim()) { alert('키워드를 입력해주세요.'); return; }
        
        const prompts = newLorePrompts.value.split(',').map(p => p.trim()).filter(p => p).slice(0, 5);
        
        loreData.push({
            id: Date.now(),
            type: activeSubTab,
            keyword: newLoreKeyword.value,
            title: newLoreTitle.value.slice(0, 20),
            content: newLoreContent.value.slice(0, 650),
            prompts: prompts,
            category: activeSubTab === 'basic' ? '기본' : '스토리'
        });

        renderLore();
        cancelAddLore.click();
    });

    // --- 4. 예산 & 관리 로직 ---
    const TOTAL_BUDGET = 20000;
    const remainingBudgetEl = document.getElementById('remainingBudget');
    const budgetBar = document.getElementById('budgetBar');
    const loreLimitBadge = document.getElementById('loreLimitBadge');
    const checkStory = document.getElementById('checkStory');
    const checkInfinite = document.getElementById('checkInfinite');
    const budgetInputs = document.querySelectorAll('.budget-input');

    function updateBudget() {
        let ded = 0;
        if (checkStory?.checked) ded += 7000;
        if (checkInfinite?.checked) ded += 3000;
        budgetInputs.forEach(i => ded += i.value.length);
        const rem = TOTAL_BUDGET - ded;
        if (remainingBudgetEl) remainingBudgetEl.textContent = rem.toLocaleString();
        if (budgetBar) budgetBar.style.width = `${Math.max(0, (rem/TOTAL_BUDGET)*100)}%`;
        if (loreLimitBadge) {
            loreLimitBadge.textContent = checkInfinite?.checked ? '무한 모드 활성' : '최대 200개 제한';
            loreLimitBadge.className = checkInfinite?.checked ? 'badge badge-success' : 'badge badge-warning';
        }
        [checkStory, checkInfinite].forEach(c => c?.closest('.option-card').classList.toggle('active', c.checked));
    }
    [checkStory, checkInfinite].forEach(c => c?.addEventListener('change', updateBudget));
    budgetInputs.forEach(i => i.addEventListener('input', updateBudget));

    window.deleteLore = (id) => { if (confirm('삭제하시겠습니까?')) { loreData = loreData.filter(i => i.id !== id); renderLore(); } };
    
    window.editLore = (id) => {
        const item = loreData.find(i => i.id === id);
        if (!item) return;
        const k = prompt('키워드:', item.keyword);
        if (k) { item.keyword = k; renderLore(); }
    };

    document.getElementById('selectAllLore')?.addEventListener('change', (e) => {
        document.querySelectorAll('.lore-checkbox').forEach(cb => cb.checked = e.target.checked);
    });

    document.getElementById('deleteSelectedLore')?.addEventListener('click', () => {
        const ids = Array.from(document.querySelectorAll('.lore-checkbox:checked')).map(cb => parseInt(cb.value));
        if (ids.length > 0 && confirm('삭제하시겠습니까?')) { loreData = loreData.filter(i => !ids.includes(i.id)); renderLore(); }
    });

    document.getElementById('loreSearch')?.addEventListener('input', (e) => renderLore(e.target.value));

    // --- 5. 이미지 업로드 & 드롭 존 로직 ---
    const uploadImgBtn = document.getElementById('uploadImgBtn');
    const imageInput = document.getElementById('imageInput');
    const dropZone = document.getElementById('imageDropZone');

    uploadImgBtn?.addEventListener('click', () => imageInput.click());
    dropZone?.addEventListener('click', () => imageInput.click());

    dropZone?.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone?.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone?.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });

    imageInput?.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    async function handleFiles(fileList) {
        const files = Array.from(fileList);
        if (files.length === 0) return;

        for (const file of files) {
            if (!file.type.startsWith('image/')) continue;
            
            const reader = new FileReader();
            const promise = new Promise((resolve) => {
                reader.onload = (event) => {
                    images.push({
                        id: Date.now() + Math.random(),
                        url: event.target.result,
                        label: file.name,
                        keywords: '',
                        description: '',
                        filter: 'none'
                    });
                    resolve();
                };
            });
            reader.readAsDataURL(file);
            await promise;
        }

        saveImages();
        renderImages();
        imageInput.value = ''; // 초기화
    }

    // 초기화
    updateBudget();
    renderLore();
    renderImages();
});
