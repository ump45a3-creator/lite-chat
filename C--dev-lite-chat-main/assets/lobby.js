(() => {
    const characterList = document.getElementById('characterList');
    const searchInput = document.getElementById('searchInput');
    const genreFilter = document.getElementById('genreFilter');

    if (!characterList) return;

    // 프리미엄 캐릭터 데이터 (이미지 경로 포함)
    const characters = [
        { 
            id: 'luna',
            name: '루나 위치 (Luna Witch)', 
            tag: '판타지 · 아카데미', 
            intro: '"별로 널 기다린 건 아니니까... 착각하지 마."',
            img: 'assets/images/luna_witch.png',
            genre: 'fantasy',
            chats: '1.2k',
            status: 'online'
        },
        { 
            id: 'nova',
            name: '노바 (Nova)', 
            tag: '사이버펑크 · 전투', 
            intro: '"도시의 어둠은 내가 벤다. 준비됐나?"',
            img: 'assets/images/nova.png',
            genre: 'cyberpunk',
            chats: '842',
            status: 'online'
        },
        { 
            id: 'asyrell',
            name: '아스릴 (Asyrell)', 
            tag: '엘프 · 정령', 
            intro: '"숲의 바람이 당신의 소식을 전해주었군요."',
            img: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=600&fit=crop',
            genre: 'fantasy',
            chats: '2.1k',
            status: 'offline'
        }
    ];

    function render() {
        const keyword = searchInput?.value.trim().toLowerCase() ?? '';
        const genre = genreFilter?.value ?? 'all';

        const filtered = characters.filter((item) => {
            const genreMatch = genre === 'all' ? true : item.genre === genre;
            const textMatch = keyword ? item.name.toLowerCase().includes(keyword) || item.tag.toLowerCase().includes(keyword) : true;
            return genreMatch && textMatch;
        });

        characterList.innerHTML = filtered
            .map((item) => `
                <article class="card">
                    <div style="height: 380px; overflow: hidden; border-radius: 12px; margin-bottom: 1.5rem;">
                        <img src="${item.img}" alt="${item.name}" class="card-img" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s;">
                    </div>
                    <div class="card-body">
                        <span class="card-tag">${item.tag}</span>
                        <h3 style="margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.75rem;">
                            ${item.name} 
                            <span class="status-dot" style="background: ${item.status === 'online' ? 'var(--success)' : '#444'}; box-shadow: ${item.status === 'online' ? '0 0 10px var(--success)' : 'none'};"></span>
                        </h3>
                        <p class="muted" style="font-size: 0.9rem; margin-bottom: 1.5rem; height: 3em; overflow: hidden;">${item.intro}</p>
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span style="font-size: 0.85rem; color: var(--accent);">진행 중인 대화 ${item.chats}</span>
                            <a href="chat.html?id=${item.id}" class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.85rem;">${item.genre === 'cyberpunk' ? '임무 수행' : '대화 시작'}</a>
                        </div>
                    </div>
                </article>
            `)
            .join('');

        if (!filtered.length) {
            characterList.innerHTML = `
                <div class="panel" style="grid-column: 1 / -1; text-align: center; padding: 4rem;">
                    <p class="muted">검색 조건에 맞는 캐릭터가 없습니다.</p>
                    <button class="btn ghost" style="margin-top: 1rem;" onclick="location.reload()">필터 초기화</button>
                </div>
            `;
        }
    }

    searchInput?.addEventListener('input', render);
    genreFilter?.addEventListener('change', render);

    render();
})();
