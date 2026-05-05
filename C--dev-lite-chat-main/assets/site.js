/**
 * LunaLobby Site Scripts
 * 문서를 동적으로 제어하고 사용자 인터랙션을 담당합니다.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. 하단 카피라이트 연도 자동 업데이트
    const yearElement = document.getElementById('year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // 2. 포털 카드 애니메이션 (Staggered Load)
    const cards = document.querySelectorAll('.portal-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 100 * index);
    });

    console.log('LunaLobby: Portal ready.');
});