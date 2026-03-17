document.addEventListener('DOMContentLoaded', () => {
  // DOM Navigation
  const setupScreen = document.getElementById('setup-screen');
  const selectionScreen = document.getElementById('selection-screen');
  const gameplayScreen = document.getElementById('gameplay-screen');
  const mainFooter = document.getElementById('main-footer');

  // Setup Elements
  const prizeList = document.getElementById('prize-list');
  const addPrizeBtn = document.getElementById('add-prize-btn');
  const startGameBtn = document.getElementById('start-game-btn');

  // Selection Elements
  const poolCountLabel = document.getElementById('pool-count');
  const backToSetupBtn = document.getElementById('back-to-setup-btn');
  const gameSelectBtns = document.querySelectorAll('.game-select-btn');

  // Gameplay Elements
  const backToSelectBtn = document.getElementById('back-to-select-btn');
  const gameplayPoolCount = document.getElementById('gameplay-pool-count');
  const minigameContainers = document.querySelectorAll('.minigame-container');

  // Popup Elements
  const resultPopup = document.getElementById('result-popup');
  const resultText = document.getElementById('result-text');
  const closePopupBtn = document.getElementById('close-popup-btn');
  const resultPopupContent = resultPopup.querySelector('.popup-content');

  const gameOverPopup = document.getElementById('game-over-popup');
  const newGameBtn = document.getElementById('new-game-btn');
  const gameOverContent = gameOverPopup.querySelector('.popup-content');

  // General Alert Popup
  const generalPopup = document.getElementById('general-popup');
  const genTitle = document.getElementById('gen-popup-title');
  const genMessage = document.getElementById('gen-popup-message');
  const genCloseBtn = document.getElementById('gen-popup-close-btn');
  const genIcon = document.getElementById('gen-popup-icon');

  // Auto Generator Popup
  const autoPopup = document.getElementById('auto-generator-popup');

  // Multi-game State
  let availablePrizes = [];
  let isAnimating = false;
  let currentGameId = null;

  // Auto Setup Elements
  const autoTotalPool = document.getElementById('auto-total-pool');
  const autoPackCount = document.getElementById('auto-pack-count');
  const autoZonkCount = document.getElementById('auto-zonk-count');
  const applyAutoBtn = document.getElementById('apply-auto-btn');
  const masterTotalDisplay = document.getElementById('master-total-display');

  // General Alert Helper
  const showAlert = (title, message, icon = 'alert-circle') => {
    genTitle.textContent = title;
    genMessage.textContent = message;
    genIcon.innerHTML = `<i data-lucide="${icon}" class="w-12 h-12 text-amber-500 fill-amber-50"></i>`;
    if (window.lucide) lucide.createIcons();

    generalPopup.classList.remove('hidden');
    setTimeout(() => {
      generalPopup.classList.add('flex', 'opacity-100');
      generalPopup.querySelector('.popup-content').classList.add('scale-100');
    }, 50);
  };

  const closeAlert = () => {
    generalPopup.querySelector('.popup-content').classList.remove('scale-100');
    generalPopup.classList.remove('opacity-100');
    setTimeout(() => { generalPopup.classList.add('hidden'); generalPopup.classList.remove('flex'); }, 300);
  };
  genCloseBtn.addEventListener('click', closeAlert);

  // Auto Generator Popup Toggles
  const openAutoPopupBtn = document.getElementById('open-auto-popup-btn');
  const closeAutoPopupBtn = document.getElementById('close-auto-popup-btn');

  const openAutoPopup = () => {
    autoPopup.classList.remove('hidden');
    setTimeout(() => {
      autoPopup.classList.add('flex', 'opacity-100');
      autoPopup.querySelector('.popup-content').classList.add('scale-100');
    }, 50);
  };

  const closeAutoPopup = () => {
    autoPopup.querySelector('.popup-content').classList.remove('scale-100');
    autoPopup.classList.remove('opacity-100');
    setTimeout(() => { autoPopup.classList.add('hidden'); autoPopup.classList.remove('flex'); }, 300);
  };

  if (openAutoPopupBtn) openAutoPopupBtn.addEventListener('click', openAutoPopup);
  if (closeAutoPopupBtn) closeAutoPopupBtn.addEventListener('click', closeAutoPopup);

  // ==========================================
  // SETUP SCREEN LOGIC
  // ==========================================
  const calculateTotalSum = () => {
    let total = 0;
    const items = document.querySelectorAll('.prize-item');
    items.forEach(item => {
      const label = item.querySelector('.prize-label').value.trim();
      const qty = parseInt(item.querySelector('.prize-qty').value) || 0;
      const matches = label.replace(/[^0-9]/g, '');
      if (matches) total += parseInt(matches) * qty;
    });
    masterTotalDisplay.textContent = 'Rp ' + total.toLocaleString('id-ID');
  };

  applyAutoBtn.addEventListener('click', () => {
    const total = parseInt(autoTotalPool.value) || 0;
    const count = parseInt(autoPackCount.value) || 0;
    const zonk = parseInt(autoZonkCount.value) || 0;

    if (total <= 0 || count <= 0) {
      showAlert("Perhatian", "Dana (Rp) dan Jumlah Amplop harus lebih dari 0!", "alert-triangle");
      return;
    }

    let step = 1000;
    if (total >= 1000000) step = 10000;
    else if (total >= 100000) step = 5000;

    let packs = Array(count).fill(0);
    let loopCount = Math.floor(total / step);
    let remainder = total % step;

    for (let i = 0; i < loopCount; i++) {
      packs[Math.floor(Math.random() * count)] += step;
    }
    if (remainder > 0) {
      packs[Math.floor(Math.random() * count)] += remainder;
    }

    const freq = {};
    packs.forEach(amt => {
      const key = amt > 0 ? 'Rp ' + amt.toLocaleString('id-ID') : 'Zonk!';
      freq[key] = (freq[key] || 0) + 1;
    });
    if (zonk > 0) {
      freq['Zonk!'] = (freq['Zonk!'] || 0) + zonk;
    }

    prizeList.innerHTML = '';
    for (const [label, qty] of Object.entries(freq)) {
      prizeList.appendChild(createPrizeItem(label, qty));
    }

    calculateTotalSum();
    closeAutoPopup();
    showAlert("Berhasil", "Daftar amplop berhasil di-generate! Sultan bisa cek di tabel daftar.", "check");
  });

  const createPrizeItem = (label = '', qty = 1) => {
    const div = document.createElement('div');
    div.className = 'flex gap-2 items-center prize-item animate-bounce-in';
    div.innerHTML = `
      <input type="text" placeholder="Misal: Rp 100.000 atau Zonk" class="flex-grow min-w-0 bg-emerald-50 border-2 border-emerald-200 rounded-xl px-4 py-3 text-emerald-900 placeholder-emerald-300 focus:outline-none focus:ring-2 focus:ring-ramadhan-accent focus:border-transparent transition-all font-bold prize-label shadow-inner" value="${label}">
      <input type="number" placeholder="Jml" class="w-16 bg-emerald-50 border-2 border-emerald-200 rounded-xl px-2 py-3 text-emerald-900 placeholder-emerald-300 focus:outline-none focus:ring-2 focus:ring-ramadhan-accent focus:border-transparent transition-all font-bold text-center prize-qty shadow-inner" value="${qty}" min="1">
      <button class="remove-prize w-[3.25rem] h-[3.25rem] flex items-center justify-center bg-red-100 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all shrink-0 active:scale-95 border-b-4 border-red-200 hover:border-red-600 active:border-b-0 active:translate-y-1">
        <i data-lucide="trash-2" class="w-5 h-5"></i>
      </button>
    `;
    div.querySelector('.remove-prize').addEventListener('click', () => {
      div.style.opacity = '0';
      div.style.transform = 'scale(0.9)';
      setTimeout(() => { div.remove(); calculateTotalSum(); }, 200);
    });

    div.querySelector('.prize-label').addEventListener('input', calculateTotalSum);
    div.querySelector('.prize-qty').addEventListener('input', calculateTotalSum);

    if (window.lucide) {
      setTimeout(() => lucide.createIcons(), 10);
    }
    return div;
  };

  addPrizeBtn.addEventListener('click', () => {
    prizeList.appendChild(createPrizeItem());
    setTimeout(() => {
      prizeList.scrollTo({ top: prizeList.scrollHeight, behavior: 'smooth' });
    }, 50);
  });

  // Init defaults
  prizeList.innerHTML = '';
  prizeList.appendChild(createPrizeItem('Rp 100.000', 1));
  prizeList.appendChild(createPrizeItem('Rp 50.000', 2));
  prizeList.appendChild(createPrizeItem('Zonk!', 3));
  calculateTotalSum();

  startGameBtn.addEventListener('click', () => {
    availablePrizes = [];
    const items = document.querySelectorAll('.prize-item');
    let hasValidItem = false;

    items.forEach(item => {
      const label = item.querySelector('.prize-label').value.trim();
      const qty = parseInt(item.querySelector('.prize-qty').value);
      if (label && qty > 0) {
        hasValidItem = true;
        for (let i = 0; i < qty; i++) {
          availablePrizes.push(label);
        }
      }
    });

    if (!hasValidItem) {
      showAlert("Perhatian", "Minimal harus ada 1 hadiah buat dimasukkan ke amplop!", "info");
      return;
    }

    // Shuffle Array
    for (let i = availablePrizes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availablePrizes[i], availablePrizes[j]] = [availablePrizes[j], availablePrizes[i]];
    }

    sessionStorage.setItem('currentPrizes', JSON.stringify(availablePrizes));

    // Transition to Selection
    setupScreen.classList.add('hidden');
    selectionScreen.classList.remove('hidden');
    updateCounterDisplays();
  });

  backToSetupBtn.addEventListener('click', () => {
    if (confirm('Kembali ke setup? Semua hadiah yang belum didapat akan diacak ulang dari awal.')) {
      selectionScreen.classList.add('hidden');
      setupScreen.classList.remove('hidden');
    }
  });

  // ==========================================
  // NAVIGATION & CORE GAME LOOP
  // ==========================================
  const updateCounterDisplays = () => {
    poolCountLabel.textContent = availablePrizes.length;
    gameplayPoolCount.textContent = availablePrizes.length;
  };

  const drawPrize = () => {
    if (availablePrizes.length === 0) return null;
    // Always take the first item since the array is already shuffled
    const prize = availablePrizes.shift();
    sessionStorage.setItem('currentPrizes', JSON.stringify(availablePrizes));
    updateCounterDisplays();
    return prize;
  };

  // Nav: Selection -> Mini-Game
  gameSelectBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (availablePrizes.length === 0) {
        checkGameOver();
        return;
      }

      const gameId = btn.getAttribute('data-game');
      currentGameId = gameId;

      selectionScreen.classList.add('hidden');
      mainFooter.classList.add('hidden');
      gameplayScreen.classList.remove('hidden');

      // Hide all games except the selected one
      minigameContainers.forEach(c => c.classList.add('hidden'));
      document.getElementById('mg-' + gameId).classList.remove('hidden');

      // Init specific game states
      initMiniGame(gameId);
    });
  });

  // Nav: Mini-Game -> Selection
  backToSelectBtn.addEventListener('click', () => {
    if (isAnimating) return;
    minigameContainers.forEach(c => c.classList.add('hidden'));
    gameplayScreen.classList.add('hidden');
    mainFooter.classList.remove('hidden');
    selectionScreen.classList.remove('hidden');
  });


  // ==========================================
  // MINI-GAME IMPLEMENTATIONS
  // ==========================================

  const initMiniGame = (gameId) => {
    isAnimating = false;

    switch (gameId) {
      case 'shuffle':
        initShuffle(); break;
      case 'scratch':
        initScratch(); break;
      case 'meter':
        initMeter(); break;
      case 'wheel':
        initWheel(); break;
      case 'pull':
        initPull(); break;
      case 'envelope':
        initEnvelope(); break;
      case 'scan':
        initScan(); break;
      case 'karma':
        initKarma(); break;
    }
  };

  // 1. KOCOK PECI 🎩
  const shuffleGrid = document.getElementById('shuffle-grid');
  const startShuffleBtn = document.getElementById('start-shuffle-btn');

  const initShuffle = () => {
    shuffleGrid.innerHTML = '';
    let isShuffling = false;

    // Create 3 Peci items
    for (let i = 0; i < 3; i++) {
      const item = document.createElement('div');
      item.className = 'shuffle-item relative flex flex-col items-center cursor-pointer transition-all duration-300';
      item.style.pointerEvents = 'none'; // Lock before start
      item.innerHTML = `
        <div class="shuffle-cap w-16 h-11 bg-emerald-800 rounded-t-lg border-b-4 border-emerald-950 shadow-chunky relative transition-transform duration-200 flex items-center justify-center">
          <div class="w-1.5 h-1.5 bg-amber-400 rounded-full -mt-2 opacity-60"></div>
        </div>
        <div class="shuffle-prize absolute bottom-4 opacity-0 transition-opacity duration-200 pointer-events-none">
          <i data-lucide="gift" class="w-7 h-7 text-amber-500 fill-amber-100"></i>
        </div>
      `;
      shuffleGrid.appendChild(item);
    }

    if (window.lucide) lucide.createIcons();

    const currentBtn = document.getElementById('start-shuffle-btn');
    const clone = currentBtn.cloneNode(true);
    currentBtn.parentNode.replaceChild(clone, currentBtn);

    const items = document.querySelectorAll('.shuffle-item');

    clone.addEventListener('click', () => {
      if (isShuffling || isAnimating) return;
      isShuffling = true;
      isAnimating = true;

      // Reset Positions
      items.forEach(item => {
        item.querySelector('.shuffle-cap').style.transform = 'translateY(0)';
        item.querySelector('.shuffle-prize').classList.add('opacity-0');
        item.style.pointerEvents = 'none';
      });

      // Step 1: Reveal Jackpot
      const itemsArr = Array.from(items);
      const randIdx = Math.floor(Math.random() * 3);
      itemsArr[randIdx].querySelector('.shuffle-cap').style.transform = 'translateY(-24px)';
      itemsArr[randIdx].querySelector('.shuffle-prize').classList.remove('opacity-0');

      setTimeout(() => {
        // Step 2: Hide Jackpot
        itemsArr[randIdx].querySelector('.shuffle-cap').style.transform = 'translateY(0)';
        itemsArr[randIdx].querySelector('.shuffle-prize').classList.add('opacity-0');

        setTimeout(() => {
          // Step 3: Shuffle Illusion
          let count = 0;
          const shuffleInterval = setInterval(() => {
            itemsArr.forEach((item, index) => {
              const offset = index === 0 ? 70 : index === 2 ? -70 : 0;
              item.style.transform = `translateX(${count % 2 === 0 ? offset : -offset}px)`;
            });
            count++;

            if (count >= 6) {
              clearInterval(shuffleInterval);
              itemsArr.forEach(item => {
                item.style.transform = 'none';
                item.style.pointerEvents = 'auto'; // Unlock
              });
              isShuffling = false;
              isAnimating = false; // Free for picking
            }
          }, 250);

        }, 400);
      }, 800);
    });

    items.forEach(item => {
      item.addEventListener('click', () => {
        if (isShuffling || isAnimating) return;
        isAnimating = true;

        const cap = item.querySelector('.shuffle-cap');
        const prizeNode = item.querySelector('.shuffle-prize');

        const prize = drawPrize();
        if (!prize) {
          checkGameOver();
          return;
        }

        cap.style.transform = 'translateY(-24px)';
        const isZonk = prize.toLowerCase().includes('zonk') || prize === '0';

        prizeNode.innerHTML = `<span class="text-xs font-black text-emerald-800 bg-amber-50 px-1 py-0.5 rounded border border-amber-200 mt-2">${isZonk ? 'Zonk' : 'THR!'}</span>`;
        prizeNode.classList.remove('opacity-0');

        if (window.confetti && !isZonk) {
          setTimeout(() => {
            confetti({
              particleCount: 30,
              spread: 40,
              origin: { y: 0.7 }
            });
          }, 200);
        }

        setTimeout(() => {
          showResult(prize);
        }, 1300);
      });
    });
  };

  // 2. GOSOK-GOSOK (Scratch Off) 🎫
  const canvas = document.getElementById('scratch-canvas');
  const ctx = canvas.getContext('2d');
  const hiddenPrizeTx = document.getElementById('scratch-hidden-prize');
  let isDragging = false;
  let prizePreDrawn = null;

  const initScratch = () => {
    hiddenPrizeTx.classList.add('opacity-0');

    // Slight timeout to ensure layout offsetWidth/offsetHeight isn't 0 (element recently un-hidden)
    setTimeout(() => {
      canvas.width = canvas.offsetWidth || 256;
      canvas.height = canvas.offsetHeight || 160;
      ctx.globalCompositeOperation = 'source-over';

      // Draw pretty pattern
      ctx.fillStyle = '#9ca3af'; // gray-400
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#6b7280'; // dark streaks
      ctx.font = 'bold 20px "Baloo 2"';
      ctx.textAlign = 'center';

      for (let i = 0; i < 5; i++) {
        ctx.fillText("GOSOK DI SINI", canvas.width / 2, (canvas.height / 4) * (i + 0.5));
      }

      prizePreDrawn = drawPrize();
      if (!prizePreDrawn) {
        checkGameOver();
        return;
      }
      hiddenPrizeTx.textContent = prizePreDrawn;
      hiddenPrizeTx.classList.remove('opacity-0');

      // Scratch Setup back inside timeout
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = 35;
    }, 150);

    const scratch = (e) => {
      if (!isDragging || isAnimating) return;
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      ctx.lineTo(x, y);
      ctx.stroke();

      checkScratchPercentage();
    };

    const startScratch = (e) => {
      isDragging = true;
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      ctx.beginPath();
      ctx.moveTo(clientX - rect.left, clientY - rect.top);
    };

    const endScratch = () => { isDragging = false; };

    // Events
    canvas.onmousedown = startScratch;
    canvas.onmousemove = scratch;
    canvas.onmouseup = endScratch;
    canvas.onmouseleave = endScratch;

    canvas.ontouchstart = (e) => { e.preventDefault(); startScratch(e); };
    canvas.ontouchmove = (e) => { e.preventDefault(); scratch(e); };
    canvas.ontouchend = endScratch;
  };

  const checkScratchPercentage = () => {
    // Only check every X pixels to save performance. But for simplicity:
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let transparentPx = 0;
    const totalPx = imageData.data.length / 4;

    // Check every 4th pixel alpha
    for (let i = 3; i < imageData.data.length; i += 4) {
      if (imageData.data[i] < 128) transparentPx++;
    }

    if (transparentPx / totalPx > 0.4 && !isAnimating) {
      // Uncover fully
      isAnimating = true;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setTimeout(() => {
        // Because we pre-drew, we call showResult directly with pre-drawn prize
        showResult(prizePreDrawn);
      }, 800);
    }
  };

  // 3. METERAN HOKI 🎯
  const meterIndicator = document.getElementById('meter-indicator');
  const stopMeterBtn = document.getElementById('stop-meter-btn');
  let meterRaf = null; // Global reference to prevent loops leakage

  const initMeter = () => {
    let meterPos = 0;
    let meterDir = 1;
    let meterIsRunning = true;

    if (meterRaf) cancelAnimationFrame(meterRaf);

    // Reset position
    if (meterIndicator) {
      meterIndicator.style.transition = 'none';
      meterIndicator.style.left = '0%';
    }

    const currentBtn = document.getElementById('stop-meter-btn');
    const clone = currentBtn.cloneNode(true);
    currentBtn.parentNode.replaceChild(clone, currentBtn);

    const tick = () => {
      if (!meterIsRunning) return;
      meterPos += 4 * meterDir; // Speed rate
      if (meterPos >= 93) { meterPos = 93; meterDir = -1; }
      if (meterPos <= 0) { meterPos = 0; meterDir = 1; }
      if (meterIndicator) meterIndicator.style.left = meterPos + '%';
      meterRaf = requestAnimationFrame(tick);
    };

    clone.addEventListener('click', () => {
      if (!meterIsRunning || isAnimating) return;
      isAnimating = true;
      meterIsRunning = false;
      cancelAnimationFrame(meterRaf);

      const prize = drawPrize();
      if (!prize) {
        checkGameOver();
        return;
      }

      let target = 12; // Zonk
      const isZonk = prize.toLowerCase().includes('zonk') || prize === '0';

      if (!isZonk) {
        const matches = prize.replace(/[^0-9]/g, '');
        const amount = matches ? parseInt(matches) : 0;

        if (amount >= 50000) {
          target = 62; // Jackpot (Green)
        } else {
          target = 37; // Kecil (Yellow)
        }
      } else {
        target = Math.random() > 0.5 ? 12 : 87; // Zonk (Red)
      }

      // Animate glide to target
      if (meterIndicator) {
        meterIndicator.style.transition = 'left 0.5s ease-out';
        meterIndicator.style.left = target + '%';
      }

      if (window.confetti && !isZonk) {
        setTimeout(() => {
          confetti({
            particleCount: 40,
            spread: 50,
            origin: { y: 0.7 }
          });
        }, 300);
      }

      setTimeout(() => {
        showResult(prize);
      }, 1300);
    });

    tick();
  };

  // 4. RODA REZEKI 🎡
  const spinBtn = document.getElementById('spin-wheel-btn');
  const wheelObj = document.getElementById('spinning-wheel');
  let currentRotation = 0;

  const initWheel = () => {
    const currentBtn = document.getElementById('spin-wheel-btn');
    const clone = currentBtn.cloneNode(true);
    currentBtn.parentNode.replaceChild(clone, currentBtn);

    clone.addEventListener('click', () => {
      if (isAnimating) return;
      isAnimating = true;

      // Calculate random spins (3-5 full rotations) + extra degrees
      const extraSpins = 3 * 360;
      const randomDeg = Math.floor(Math.random() * 360);
      currentRotation += extraSpins + randomDeg;

      wheelObj.style.transform = `rotate(${currentRotation}deg)`;

      // Wait for CSS transition (3s) to finish
      setTimeout(() => triggerWin(), 3200);
    });
  };

  // 5. TARIK TALI REZEKI 🧵
  let pullInterval = null; // Global to prevent intervals leak

  const initPull = () => {
    const pullItem = document.getElementById('pull-item');
    const tapBtn = document.getElementById('tap-pull-btn');
    if (!pullItem || !tapBtn) return;

    const maxY = 111;
    const minY = -10;
    let currentY = maxY;

    pullItem.style.transition = 'transform 0.1s ease-out';
    pullItem.style.transform = `translateY(${maxY}px)`;

    // Clear Previous Interval
    if (pullInterval) clearInterval(pullInterval);

    // Setup Gravity simulated ticks
    pullInterval = setInterval(() => {
      if (isAnimating) return;
      if (currentY < maxY) {
        currentY += 1.3; // Gravity weight pull down
        if (currentY > maxY) currentY = maxY;
        pullItem.style.transition = 'transform 0.1s ease-out'; // re-apply smooth drop
        pullItem.style.transform = `translateY(${Math.floor(currentY)}px)`;
      }
    }, 40);

    const currentBtn = document.getElementById('tap-pull-btn');
    const clone = currentBtn.cloneNode(true);
    currentBtn.parentNode.replaceChild(clone, currentBtn);

    clone.addEventListener('click', () => {
      if (isAnimating) return;

      currentY -= 22; // Lift up 22px on spam tap
      if (currentY < minY) currentY = minY;

      pullItem.style.transition = 'none'; // Instant snappy response on click
      pullItem.style.transform = `translateY(${Math.floor(currentY)}px)`;

      if (currentY <= minY + 2) {
        clearInterval(pullInterval);
        isAnimating = true;

        pullItem.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        pullItem.style.transform = 'translateY(-35px)'; // Peak lifting

        const prize = drawPrize();
        if (!prize) {
          checkGameOver();
          return;
        }

        const isZonk = prize.toLowerCase().includes('zonk') || prize === '0';
        if (window.confetti && !isZonk) {
          setTimeout(() => {
            confetti({
              particleCount: 40,
              spread: 50,
              origin: { y: 0.6 }
            });
          }, 200);
        }

        setTimeout(() => {
          showResult(prize);
          if (pullInterval) clearInterval(pullInterval);
        }, 1400);
      }
    });
  };

  // 6. PILIH AMPLOP ✉️
  const envGrid = document.getElementById('flat-envelope-grid');

  const initEnvelope = () => {
    envGrid.innerHTML = '';
    // Draw up to 12 envelopes for visual layout, or less if pool is small
    const numEnvelopes = Math.min(availablePrizes.length, 12);

    for (let i = 0; i < numEnvelopes; i++) {
      const env = document.createElement('div');
      env.className = 'envelope-card animate-bounce-in';
      env.style.animationDelay = `${(i % 5) * 50}ms`;
      env.innerHTML = '<i data-lucide="mail" class="w-8 h-8 text-amber-600"></i>';

      if (window.lucide) {
        setTimeout(() => lucide.createIcons(), 10);
      }

      env.addEventListener('click', () => {
        if (isAnimating) return;
        isAnimating = true;

        env.classList.add('opened');

        const prize = drawPrize();
        if (!prize) {
          checkGameOver();
          return;
        }



        const isZonk = prize.toLowerCase().includes('zonk') || prize.toLowerCase().includes('kosong') || prize === '0';
        if (window.confetti && !isZonk) {
          confetti({
            particleCount: 30,
            spread: 40,
            origin: { y: 0.8 }
          });
        }

        setTimeout(() => {
          showResult(prize);
        }, 1500);
      });

      envGrid.appendChild(env);
    }
  };
  // 7. SCAN SIDIK JARI 🔬
  const initScan = () => {
    const scanTarget = document.getElementById('scan-target');
    const flasher = document.getElementById('scan-prize-flasher');
    const laser = document.getElementById('scan-laser');
    const fingerIcon = document.getElementById('scan-finger-icon');
    if (!scanTarget) return;

    let scanTimeout = null;
    let flashInterval = null;

    // Reset states
    laser.classList.add('hidden');
    laser.style.top = '0%';
    flasher.classList.add('opacity-0');
    fingerIcon.className = 'w-16 h-16 text-emerald-400 transition-colors duration-200';

    const startScan = (e) => {
      if (isAnimating) return;
      if (e.cancelable) e.preventDefault();

      laser.classList.remove('hidden');
      flasher.classList.remove('opacity-0');
      fingerIcon.className = 'w-16 h-16 text-rose-400 animate-pulse transition-colors';

      let laserPos = 0;
      let laserDir = 1;
      const prizesCycle = ["Rp 100.000", "Zonk!", "Rp 50.000", "Rp 10.000", "Zonk!", "Rp 75.000"];

      if (flashInterval) clearInterval(flashInterval);

      flashInterval = setInterval(() => {
        // 1. Move laser
        laserPos += 2.5 * laserDir;
        if (laserPos >= 100) { laserPos = 100; laserDir = -1; }
        if (laserPos <= 0) { laserPos = 0; laserDir = 1; }
        laser.style.top = laserPos + '%';

        // 2. Flash prizes at slower rate
        if (Math.floor(laserPos) % 4 === 0) {
          flasher.textContent = prizesCycle[Math.floor(Math.random() * prizesCycle.length)];
        }
      }, 20);

      // Trigger win after 3s hold
      if (scanTimeout) clearTimeout(scanTimeout);
      scanTimeout = setTimeout(() => {
        clearInterval(flashInterval);
        isAnimating = true;

        laser.classList.add('hidden');
        flasher.classList.add('opacity-0');

        const prize = drawPrize();
        if (!prize) { checkGameOver(); return; }

        if (window.confetti && !prize.toLowerCase().includes('zonk')) {
          setTimeout(() => { confetti({ particleCount: 40, spread: 50 }); }, 100);
        }

        setTimeout(() => { showResult(prize); }, 800);
      }, 3000);
    };

    const cancelScan = () => {
      if (isAnimating) return;
      clearTimeout(scanTimeout);
      if (flashInterval) clearInterval(flashInterval);

      laser.classList.add('hidden');
      laser.style.top = '0%';
      flasher.classList.add('opacity-0');
      fingerIcon.className = 'w-16 h-16 text-emerald-400 transition-colors duration-200';
    };

    // Binding Controller with Unified PointerEvents
    if (!scanTarget.dataset.listenersBound) {
      scanTarget.addEventListener('pointerdown', startScan);
      scanTarget.addEventListener('pointerup', cancelScan);
      scanTarget.addEventListener('pointerleave', cancelScan);
      scanTarget.addEventListener('pointercancel', cancelScan);
      scanTarget.dataset.listenersBound = "true";
    }
  };


  // 8. KALKULATOR AKHLAK ⚖️
  const initKarma = () => {
    const inputArea = document.getElementById('karma-input-area');
    const analysisArea = document.getElementById('karma-analysis-area');
    const nameInput = document.getElementById('karma-name');
    const startBtn = document.getElementById('karma-start-btn');
    const statusText = document.getElementById('karma-status-text');
    const progress = document.getElementById('karma-progress');

    if (!inputArea || !analysisArea) return;

    // Reset states
    inputArea.classList.remove('hidden');
    analysisArea.classList.add('hidden');
    if (nameInput) nameInput.value = '';
    if (progress) progress.style.width = '0%';
    if (statusText) statusText.textContent = 'Menghubungkan ke pusat data amal...';

    const currentBtn = document.getElementById('karma-start-btn');
    const clone = currentBtn.cloneNode(true);
    currentBtn.parentNode.replaceChild(clone, currentBtn);

    clone.addEventListener('click', () => {
      if (isAnimating) return;
      
      const name = nameInput.value.trim();
      if (!name) { alert('Masukkan namamu dulu, Sultan!'); return; }

      inputArea.classList.add('hidden');
      analysisArea.classList.remove('hidden');
      
      isAnimating = true;

      const lowerName = name.toLowerCase();
      let statuses = [
        "Mengambil riwayat amal...",
        "Menghitung jumlah puasa bolong...",
        "Mengecek riwayat ghibah WhatsApp...",
        "Mengukur tingkat kesabaran...",
        "Mendaftar antrean pahala...",
        "Menetapkan vonis akhir..."
      ];

      // Easter Egg triggers
      if (lowerName === "rangga prastio") {
        statuses = [
          "Scanning jejak code sakti...",
          "Merapikan repository GitHub...",
          "Membasmi bug hantu di browser...",
          "Mengoptimasi frame rendering...",
          "Menilai standar arsitektur...",
          "Menetapkan vonis developer..."
        ];
      } else if (lowerName === "hikode") {
        statuses = [
          "Mengkoneksikan ke server Hikode...",
          "Menganalisis performa produk...",
          "Mengukur tingkat kepuasan user...",
          "Meningkatkan skalabilitas web...",
          "Mem-backup database database...",
          "Menetapkan vonis perusahaan..."
        ];
      }

      let step = 0;
      let percentage = 0;

      const interval = setInterval(() => {
        percentage += 10;
        if (progress) progress.style.width = `${percentage}%`;

        if (percentage % 20 === 0 && step < statuses.length - 1) {
          step++;
          if (statusText) statusText.textContent = statuses[step];
        }

        if (percentage >= 100) {
          clearInterval(interval);
          
          const prize = drawPrize();
          if (!prize) { checkGameOver(); return; }

          const isZonk = prize.toLowerCase().includes('zonk') || prize === '0';
          let verdict = "";

          if (lowerName === "rangga prastio") {
            verdict = isZonk 
              ? "Bug terdeteksi di dompet! Coba restart build." 
              : "Developer Terpilih! Code Anda flawless, Anda layak dapat THR:";
          } else if (lowerName === "hikode") {
            verdict = isZonk 
              ? "Server Down di akhir bulan! Coba reboot dompet." 
              : "Perusahaan Terbaik! Membangun masa depan digital, ini THR Anda:";
          } else {
            verdict = isZonk 
              ? "Terlalu banyak dosa. Coba lagi tahun depan!" 
              : "Akhlak Sempurna! Anda layak dapat THR:";
          }
          
          setTimeout(() => {
            showResult(prize, verdict);
          }, 800);
        }
      }, 350); 
    });
  };


  // ==========================================
  // RESULT & STATE HANDLING
  // ==========================================

  // Wrapper for games that draw dynamically (1,3,4,5,6)
  const triggerWin = () => {
    const prize = drawPrize();
    if (prize) {
      showResult(prize);
    } else {
      checkGameOver();
    }
  };

  const showResult = (prize, customSubtitle = null) => {
    resultText.textContent = prize;
    
    // Auto clear name if coming from karma input buffer
    const nameInput = document.getElementById('karma-name');
    if (nameInput) nameInput.value = '';

    const isZonk = prize.toLowerCase().includes('zonk') || prize.toLowerCase().includes('kosong') || prize === '0';
    const popupEmoji = document.getElementById('popup-emoji');
    const popupTitle = document.getElementById('popup-title');
    const popupSubtitle = document.getElementById('popup-subtitle');

    if (isZonk) {
      popupEmoji.innerHTML = '<i data-lucide="frown" class="w-16 h-16 text-emerald-600"></i>';
      popupEmoji.className = 'mb-2 drop-shadow-md animate-bounce-slow grayscale opacity-70';
      popupTitle.textContent = 'Yahhh...';
      popupTitle.className = 'text-2xl font-black text-emerald-800/60 mb-1';
      popupSubtitle.textContent = customSubtitle || 'Sayang sekali, kamu dapet:';
      resultText.className = 'text-2xl font-black text-emerald-800 break-words drop-shadow-sm mt-3';
    } else {
      popupEmoji.innerHTML = '<i data-lucide="gift" class="w-16 h-16 text-emerald-800 fill-emerald-200"></i>';
      popupEmoji.className = 'mb-2 drop-shadow-md animate-bounce-slow';
      popupTitle.textContent = 'Alhamdulillah!';
      popupTitle.className = 'text-2xl font-black text-emerald-800 mb-1';
      popupSubtitle.textContent = customSubtitle || 'Kamu dapat THR';
      resultText.className = 'text-3xl font-black text-ramadhan-darkaccent break-words drop-shadow-sm mt-3';
      fireConfetti();
    }

    resultPopup.classList.remove('hidden');
    requestAnimationFrame(() => {
      resultPopup.classList.remove('opacity-0');
      resultPopupContent.classList.add('show');
    });
  };

  const fireConfetti = () => {
    const endDefault = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };
    confetti(Object.assign({}, endDefault, { particleCount: 100, origin: { x: 0.5, y: 0.5 } }));
  };

  closePopupBtn.addEventListener('click', () => {
    resultPopupContent.classList.remove('show');
    resultPopup.classList.add('opacity-0');

    setTimeout(() => {
      resultPopup.classList.add('hidden');
      isAnimating = false; // Free lock

      // Close out current game UI and go back to selection screen
      minigameContainers.forEach(c => c.classList.add('hidden'));
      gameplayScreen.classList.add('hidden');
      mainFooter.classList.remove('hidden');
      selectionScreen.classList.remove('hidden');

      checkGameOver();
    }, 300);
  });

  const checkGameOver = () => {
    if (availablePrizes.length === 0) {
      selectionScreen.classList.add('hidden'); // Hide selection too

      gameOverPopup.classList.remove('hidden');
      requestAnimationFrame(() => {
        gameOverPopup.classList.remove('opacity-0');
        gameOverContent.classList.add('show');
      });

      confetti({ particleCount: 50, origin: { x: 0.2, y: 0.8 }, spread: 60 });
      confetti({ particleCount: 50, origin: { x: 0.8, y: 0.8 }, spread: 60 });
    }
  };

  const resetToSetup = () => {
    gameOverContent.classList.remove('show');
    gameOverPopup.classList.add('opacity-0');

    setTimeout(() => {
      gameOverPopup.classList.add('hidden');
      selectionScreen.classList.add('hidden');
      gameplayScreen.classList.add('hidden');
      setupScreen.classList.remove('hidden');
      mainFooter.classList.remove('hidden');

      availablePrizes = [];
      sessionStorage.removeItem('currentPrizes');
    }, 300);
  };

  newGameBtn.addEventListener('click', resetToSetup);

  // Share Result Handler
  const shareResultBtn = document.getElementById('share-result-btn');
  if (shareResultBtn) {
    shareResultBtn.addEventListener('click', () => {
      const prize = document.getElementById('result-text').textContent.trim();
      const isZonk = prize.toLowerCase().includes('zonk') || prize === '0';
      const text = isZonk 
         ? "Yah, dapet Zonk di Game Berburu THR 🌙 Cek hoki kamu juga di sini!"
         : `Alhamdulillah, dapet ${prize} di Game Berburu THR 🌙 Cek hoki kamu juga di sini!`;

      if (navigator.share) {
         navigator.share({
             title: 'Game Berburu THR Ramadan 🌙',
             text: text,
             url: 'https://thr.hikode.cloud'
         }).catch(() => {});
      } else {
         navigator.clipboard.writeText('https://thr.hikode.cloud');
         alert('Link game berhasil disalin ke clipboard! 📋 Bagikan ke temanmu.');
      }
    });
  }

  // Initial Check (Recover state)
  const savedPrizes = sessionStorage.getItem('currentPrizes');
  if (savedPrizes) {
    availablePrizes = JSON.parse(savedPrizes);
    if (availablePrizes.length > 0) {
      if (confirm('Ada sesi bagi-bagi THR yang belum selesai. Lanjutkan?')) {
        setupScreen.classList.add('hidden');
        selectionScreen.classList.remove('hidden');
        updateCounterDisplays();
      } else {
        sessionStorage.removeItem('currentPrizes');
      }
    }
  }
});
