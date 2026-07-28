/**
 * REDNYMF.GG - КЛИЕНТСКИЙ АРХИТЕКТУРНЫЙ СЦЕНАРИЙ
 * Модуль инициализации глобального состояния и интерактива
 */

document.addEventListener('DOMContentLoaded', () => {
    initUIControls();
    initGameFilters();
    initSpaceBackground();
    initBackendSync(); // Заготовка под интеграцию с сервером Мафиози
});

/**
 * БЛОК 1: Управление базовыми интерфейсными компонентами (UI)
 */
function initUIControls() {
    const rightPanel = document.getElementById('right-panel');
    const toggleBtn = document.getElementById('toggle-btn');
    const profileTrigger = document.getElementById('profile-trigger');
    const profileMenu = document.getElementById('profile-menu');
    const settingsModal = document.getElementById('settings-modal');
    const closeModalBtn = document.getElementById('modal-close-btn');
    const badgeOptions = document.querySelectorAll('.badge-option');
    const dropdownItems = document.querySelectorAll('.dropdown-item');

    // Компоненты сохранения данных профиля
    const saveProfileBtn = document.getElementById('save-profile-btn');
    const inputNick = document.getElementById('input-nick');
    const inputRank = document.getElementById('input-rank');
    const userNicknameDisplay = document.querySelector('.user-nickname');
    const userStatusTextDisplay = document.querySelector('.user-status-text');
    const userTierDisplay = document.querySelector('.user-tier');

    let selectedBadgeType = localStorage.getItem('rn_badge') || 'regular';

    // Выгрузка сохраненного состояния из localStorage
    // Выгрузка сохраненного состояния из localStorage
    const navAvatar = document.getElementById('nav-avatar');
    const menuAvatar = document.getElementById('menu-avatar');
    const menuTier = document.getElementById('menu-tier');
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');

    function loadSavedProfile() {
        const savedNick = localStorage.getItem('rn_nickname') || 'REDNYMF';
        const savedRank = localStorage.getItem('rn_rank') || '7,500 MMR';
        const savedBadge = localStorage.getItem('rn_badge') || 'regular';
        const savedStatus = localStorage.getItem('rn_status') || 'online';

        if (userNicknameDisplay) userNicknameDisplay.textContent = savedNick;
        if (inputNick) inputNick.value = savedNick;
        if (inputRank) inputRank.value = savedRank;
        selectedBadgeType = savedBadge;

        // Автоматическая генерация первой буквы для аватарок
        const firstLetter = savedNick.charAt(0).toUpperCase();
        if (navAvatar) navAvatar.textContent = firstLetter;
        if (menuAvatar) menuAvatar.textContent = firstLetter;

        // Перерисовка визуального стиля погона в меню
        if (menuTier) {
            menuTier.className = 'user-tier';
            menuTier.removeAttribute('style');
            
            if (savedBadge === 'premium') {
                menuTier.classList.add('premium');
                menuTier.textContent = 'PREMIUM STATUS';
            } else if (savedBadge === 'custom') {
                menuTier.textContent = 'TOP-1';
                menuTier.style.backgroundColor = '#ff0055';
                menuTier.style.color = '#fff';
                menuTier.style.padding = '2px 6px';
                menuTier.style.borderRadius = '4px';
            } else {
                menuTier.textContent = 'ОГУЗОК';
                menuTier.style.color = '#8f94a8';
            }
        }

        // Рендеринг индикатора сетевого статуса и текста
        if (statusDot && statusText) {
            statusDot.className = `user-status-dot ${savedStatus}`;
            
            if (savedStatus === 'online') {
                statusText.textContent = 'В СЕТИ | ОНЛАЙН';
            } else if (savedStatus === 'afk') {
                statusText.textContent = 'АФК | ОТДЫХАЕТ';
            } else if (savedStatus === 'ingame') {
                statusText.textContent = `В ИГРЕ | ${savedRank}`;
            } else if (savedStatus === 'offline') {
                statusText.textContent = 'НЕ В СЕТИ';
            }
        }

        // Подсветка активной карточки погона в модальном окне
        badgeOptions.forEach(opt => {
            opt.classList.remove('active');
            if (opt.getAttribute('data-badge') === savedBadge) opt.classList.add('active');
        });
    }


    // Первичная инициализация данных при загрузке
    loadSavedProfile();

    // Контроль видимости правой панели контактов
    toggleBtn.addEventListener('click', () => {
        rightPanel.classList.toggle('hidden');
        if (rightPanel.classList.contains('hidden')) {
            toggleBtn.style.transform = 'translateY(-50%) rotate(180deg)';
        } else {
            toggleBtn.style.transform = 'translateY(-50%) rotate(0deg)';
        }
    });

    // Контроль выпадающего меню профиля пользователя
    profileTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        profileMenu.classList.toggle('active');
    });

    document.addEventListener('click', () => {
        profileMenu.classList.remove('active');
    });

    // Открытие модального окна из выпадающего списка
    dropdownItems.forEach(item => {
        if (item.textContent.includes('Настройки')) {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                settingsModal.classList.add('active');
                profileMenu.classList.remove('active');
            });
        }
    });

    // Закрытие модального окна настроек аккаунта
    closeModalBtn.addEventListener('click', () => settingsModal.classList.remove('active'));
    
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) settingsModal.classList.remove('active');
    });

    
    // Переключение элементов в селекторе погонов с защитой от наглецов
    badgeOptions.forEach(option => {
        option.addEventListener('click', () => {
            if (option.classList.contains('locked')) {
                alert('Бро, этот погон заблокирован. Купи PREMIUM в ТГ-боте или стань ТОП-1!');
                return;
            }
            badgeOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            selectedBadgeType = option.getAttribute('data-badge');
        });
    });


    // Фиксация изменений и запись в локальную БД
    if (saveProfileBtn) {
        saveProfileBtn.addEventListener('click', () => {
            const nextNick = inputNick.value.trim();
            const nextRank = inputRank.value.trim();

            if (!nextNick) {
                alert('Игровой никнейм не может быть пустым!');
                return;
            }

            localStorage.setItem('rn_nickname', nextNick);
            localStorage.setItem('rn_rank', nextRank);
            localStorage.setItem('rn_badge', selectedBadgeType);

            loadSavedProfile();
            settingsModal.classList.remove('active');
        });
    }
}


/**
 * БЛОК 2: Динамическая фильтрация игровых пространств
 */
function initGameFilters() {
    const sidebarIcons = document.querySelectorAll('.sidebar-icon');
    const gameTitle = document.getElementById('section-game-title');
    const playerCards = document.querySelectorAll('.player-card');

    // Элементы индикации статуса в шапке
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');

    const gameNames = {
        all: "Доступные тиммейты | Все игры",
        D2: "Доступные тиммейты | Dota 2",
        CS: "Доступные тиммейты | CS 2",
        VL: "Доступные тиммейты | Valorant"
    };

    // Четкие названия игр для вывода в профиль пользователя
    const profileGameNames = {
        D2: "DOTA 2",
        CS: "CS 2",
        VL: "VALORANT"
    };

    sidebarIcons.forEach(icon => {
        icon.addEventListener('click', () => {
            sidebarIcons.forEach(i => i.classList.remove('active'));
            icon.classList.add('active');

            const filterValue = icon.getAttribute('data-filter');
            if (gameTitle) gameTitle.textContent = gameNames[filterValue];

            // [АВТОМАТИЧЕСКАЯ СМЕНА СТАТУСА]
            if (statusDot && statusText) {
                if (filterValue === 'all') {
                    // Возврат на главную вкладку хаба — статус "В сети"
                    statusDot.className = 'user-status-dot online';
                    statusText.textContent = 'В СЕТИ | ОНЛАЙН';
                    localStorage.setItem('rn_status', 'online');
                } else {
                    // Клик по конкретной игре — статус "В игре"
                    statusDot.className = 'user-status-dot ingame';
                    
                    // Достаем сохраненный ранг/MMR геймера
                    const savedRank = localStorage.getItem('rn_rank') || '7,500 MMR';
                    const activeGame = profileGameNames[filterValue];
                    
                    // Собираем сочный статус, например: В ИГРЕ | CS 2 (Faceit 8 LVL)
                    statusText.textContent = `В ИГРЕ | ${activeGame} (${savedRank})`;
                    localStorage.setItem('rn_status', 'ingame');
                }
            }

            playerCards.forEach(card => {
                const cardGame = card.getAttribute('data-game');
                if (filterValue === 'all' || cardGame === filterValue) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

    // [АВТОМАТИЧЕСКИЙ АФК-ТАЙМЕР]
    let afkTimeout;
    
    function resetAfkTimer() {
        // Если пользователь вернулся и до этого был АФК
        if (localStorage.getItem('rn_status') === 'afk') {
            localStorage.setItem('rn_status', 'online');
            if (statusDot && statusText) {
                statusDot.className = 'user-status-dot online';
                statusText.textContent = 'В СЕТИ | ОНЛАЙН';
            }
        }
        
        // Сбрасываем старый таймер и заводим новый на 3 минуты (180000 мс)
        clearTimeout(afkTimeout);
        afkTimeout = setTimeout(() => {
            // Включаем АФК только если пользователь не находится прямо сейчас в игре
            const currentStatus = localStorage.getItem('rn_status');
            if (currentStatus !== 'ingame') {
                localStorage.setItem('rn_status', 'afk');
                if (statusDot && statusText) {
                    statusDot.className = 'user-status-dot afk';
                    statusText.textContent = 'АФК | ОТДЫХАЕТ';
                }
            }
        }, 180000); 
    }

    // Слушаем любые действия юзера на сайте для сброса АФК
    window.addEventListener('mousemove', resetAfkTimer);
    window.addEventListener('keydown', resetAfkTimer);
    window.addEventListener('mousedown', resetAfkTimer);
    
    // Первый запуск таймера при загрузке
    resetAfkTimer();


/**
 * БЛОК 3: Рендеринг физической модели интерактивного космоса (Canvas)
 */
function initSpaceBackground() {
    const canvas = document.getElementById('cyber-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const mouse = { x: null, y: null, pulseRadius: 0, activePulse: false };

    window.addEventListener('mousedown', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.activePulse = true;
        mouse.pulseRadius = 0;

        stars.forEach(star => {
            const dx = star.x - mouse.x;
            const dy = star.y - mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 120) {
                const force = (120 - distance) / 120;
                star.vx += (dx / distance) * force * 6;
                star.vy += (dy / distance) * force * 6;
            }
        });
    });

    const planets = [
        { x: 0.15, y: 0.25, r: 40, color: 'rgba(255, 255, 255, 0.012)', hasRings: true },
        { x: 0.85, y: 0.35, r: 65, color: 'rgba(255, 255, 255, 0.008)', hasRings: false },
        { x: 0.65, y: 0.75, r: 25, color: 'rgba(255, 255, 255, 0.015)', hasRings: false }
    ];

    const stars = [];
    const starCount = 35;

    class PhysicalStar {
        constructor() {
            this.size = Math.random() * 5 + 3;
            this.mass = this.size;
            this.x = Math.random() * (canvas.width - this.size * 2) + this.size;
            this.y = Math.random() * (canvas.height - this.size * 2) + this.size;
            this.vx = (Math.random() - 0.5) * 0.3;
            this.vy = (Math.random() - 0.5) * 0.3;
            this.opacity = Math.random() * 0.5 + 0.2;
        }

        update() {
            this.vx *= 0.97;
            this.vy *= 0.97;
            const cx = canvas.width / 2;
            const cy = canvas.height / 2;
            this.vx += (cx - this.x) * 0.000008;
            this.vy += (cy - this.y) * 0.000008;
            this.x += this.vx;
            this.y += this.vy;

            if (this.x - this.size < 0) { this.x = this.size; this.vx *= -1; }
            if (this.x + this.size > canvas.width) { this.x = canvas.width - this.size; this.vx *= -1; }
            if (this.y - this.size < 0) { this.y = this.size; this.vy *= -1; }
            if (this.y + this.size > canvas.height) { this.y = canvas.height - this.size; this.vy *= -1; }
        }

        draw() {
            ctx.save();
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(this.x - this.size, this.y);
            ctx.lineTo(this.x + this.size, this.y);
            ctx.moveTo(this.x, this.y - this.size);
            ctx.lineTo(this.x, this.y + this.size);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(this.x, this.y, 0.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity + 0.2})`;
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < starCount; i++) {
        stars.push(new PhysicalStar());
    }

    function resolveCollision(star1, star2) {
        const xVelocityDiff = star1.vx - star2.vx;
        const yVelocityDiff = star1.vy - star2.vy;
        const xDist = star2.x - star1.x;
        const yDist = star2.y - star1.y;

        if (xVelocityDiff * xDist + yVelocityDiff * yDist >= 0) {
            const angle = -Math.atan2(star2.y - star1.y, star2.x - star1.x);
            const m1 = star1.mass;
            const m2 = star2.mass;
            const u1 = rotate(star1.vx, star1.vy, angle);
            const u2 = rotate(star2.vx, star2.vy, angle);
            const v1 = { x: u1.x * (m1 - m2) / (m1 + m2) + u2.x * 2 * m2 / (m1 + m2), y: u1.y };
            const v2 = { x: u2.x * (m2 - m1) / (m1 + m2) + u1.x * 2 * m1 / (m1 + m2), y: u2.y };
            const vFinal1 = rotate(v1.x, v1.y, -angle);
            const vFinal2 = rotate(v2.x, vFinal2.x = vFinal2.y, -angle);

            star1.vx = vFinal1.x; star1.vy = vFinal1.y;
            star2.vx = vFinal2.x; star2.vy = vFinal2.y;
        }
    }

    function rotate(vx, vy, angle) {
        return { x: vx * Math.cos(angle) - vy * Math.sin(angle), y: vx * Math.sin(angle) + vy * Math.cos(angle) };
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        planets.forEach(p => {
            const realX = canvas.width * p.x;
            const realY = canvas.height * p.y;
            ctx.beginPath();
            ctx.arc(realX, realY, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();

            if (p.hasRings) {
                ctx.beginPath();
                ctx.ellipse(realX, realY, p.r * 1.8, p.r * 0.3, -Math.PI / 8, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.008)';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        });

        for (let i = 0; i < stars.length; i++) {
            for (let j = i + 1; j < stars.length; j++) {
                const dx = stars[i].x - stars[j].x;
                const dy = stars[i].y - stars[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < (stars[i].size + stars[j].size) * 0.8) {
                    resolveCollision(stars[i], stars[j]);
                }
            }
        }

        stars.forEach(star => { star.update(); star.draw(); });

        if (mouse.activePulse) {
            ctx.beginPath();
            ctx.arc(mouse.x, mouse.y, mouse.pulseRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.08 * (1 - mouse.pulseRadius / 90)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
            mouse.pulseRadius += 5;
            if (mouse.pulseRadius > 90) mouse.activePulse = false;
        }

        requestAnimationFrame(animate);
    }
    animate();
}

/** БЛОК 4 **/

function initBackendSync() {
    console.log("[REDNYMF.GG] Системный модуль бэкенда инициализирован. Ожидание WebSocket-токена...");
    
    // Синхронизация измененного профиля с бэкендом базы данных
    window.syncProfileWithBackend = async function(nickname, rank, badge) {
        console.log(`[Бэкенд-логирование]: Отправка пакета профиля: Ник: ${nickname}, Ранг: ${rank}, Бадж: ${badge}`);
        
        try {
            /*
            const response = await fetch('/api/profile/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nickname, rank, badge })
            });
            const data = await response.json();
            console.log('Ответ сервера:', data);
            */
        } catch (err) {
            console.error('Ошибка синхронизации с бэкендом:', err);
        }
    };

    // Обновление сетевого статуса контактов (Online/Offline)
    window.updateFriendStatus = function(friendName, isOnline) {
        console.log(`Синхронизация данных: Контакт ${friendName} изменил статус на ${isOnline ? 'Online' : 'Offline'}`);
    };

    // Логирование и отправка исходящих сообщений чата
    window.sendChatMessage = function(text) {
        console.log(`Бэкенд-логирование: Исходящий пакет сообщения чата: "${text}"`);
    };
}
