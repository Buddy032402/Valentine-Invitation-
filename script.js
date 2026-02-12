// ============= script.js =============
    // PROFESSIONAL VALENTINE INVITATION WITH ELEGANT GIRLY DYNAMICS
    // Separate file concept: all JS here, uses CSS classes above

    (function(){
      "use strict";

      // ---------- IMAGES from /images folder (using placeholder emoji but also actual PNG fallback) ----------
      // For the demo, we simulate images folder; the src will point to "./images/flower.png" etc.
      // If images not exist, we show emoji & alt text — but perfect for real deployment.
      const IMAGES = {
        flower: { src: './images/flower.png', emoji: '🌹' },
        chocolate: { src: './images/chocolate.png', emoji: '🍫' },
        heart: { src: './images/heart.png', emoji: '💖' }
      };

      // ---------- State management ----------
      let currentState = {
        pageType: 'landing',     // 'landing', 'begPage1..N', 'giftPage', 'loveLetterPage'
        noClickCount: 0,
        selectedGift: null
      };

      // ---------- DOM elements ----------
      const appEl = document.getElementById('app');

      // ---------- Helper: set favicon (page icon) ----------
      function setFavicon(type) {
        // type: 'happy' for yes, 'sad' for all no pages
        let link = document.querySelector("link[rel*='icon']") || document.createElement('link');
        link.type = 'image/x-icon';
        link.rel = 'shortcut icon';
        if (type === 'happy') {
          link.href = './images/happy_icon.png';
        } else {
          link.href = './images/sad_icon.png';
        }
        document.getElementsByTagName('head')[0].appendChild(link);
      }

      // ---------- Helper: play click sound ----------
      function playClickSound() {
        const clickSound = document.getElementById('clickSound');
        if (clickSound) {
          try {
            clickSound.currentTime = 0; // reset to start
            clickSound.play().catch(e => console.log('Click sound failed:', e));
          } catch (e) {
            console.log('Click sound error:', e);
          }
        }
      }
      // default: set sad? no, landing is neutral, but we set sad for No pages. We set happy when Yes clicked.
      
      // ---------- Render page according to currentState ----------
      function render() {
        const { pageType, noClickCount, selectedGift } = currentState;

        if (pageType === 'giftPage') {
          setFavicon('happy');  // yes reached -> happy icon
          renderGiftSelection();
        } else if (pageType === 'loveLetterPage') {
          setFavicon('happy');  // love letter page also happy
          renderLoveLetter();
        } else if (pageType.startsWith('beg')) {
          setFavicon('sad');    // all no/begging pages have sad icon
          renderBegPage(noClickCount);
        } else if (pageType === 'landing') {
          // landing: default icon – we can set neutral or remove. but we keep maybe sad? for consistency: no sad until she clicks no.
          // I'll set default favicon to neutral (remove custom) – but we use empty? keep default browser; but we set only on No/Yes.
          // clear custom? let’s set happy? no, let’s clear to no custom.
          clearFavicon();
          renderLanding();
        }
      }

      function clearFavicon() {
        const links = document.querySelectorAll("link[rel*='icon']");
        links.forEach(link => link.remove());
        // optionally set default dummy
      }

      // ------- LANDING PAGE (first view) -------
      function renderLanding() {
        const html = `
          <div class="container">
            <h1 class="valentine-question">🌸 will you be my Valentine? 🌸</h1>
            <span class="girly-sub">my sweetest wish</span>
            <div class="button-group" id="buttonGroupLanding">
              <button class="btn btn-yes" id="yesBtnLanding">Yes 🩷</button>
              <button class="btn btn-no" id="noBtnLanding">No 💔</button>
            </div>
          </div>
        `;
        appEl.innerHTML = html;
        attachLandingEvents();
      }

      function attachLandingEvents() {
        const yesBtn = document.getElementById('yesBtnLanding');
        const noBtn = document.getElementById('noBtnLanding');
        if (yesBtn) yesBtn.addEventListener('click', function(e) {
          playClickSound();
          handleYesFromAnyPage();
        });
        if (noBtn) noBtn.addEventListener('click', function(e) {
          playClickSound();
          // first no: go to begging page 1
          currentState.pageType = 'beg1';
          currentState.noClickCount = 1;
          render();
        });
      }

      // ------- BEG PAGES (No sequence: yes grows, no moves) -------
      function renderBegPage(clickCount) {
        // clickCount starts at 1, increases each time No is clicked
        
        // create a unique page with begging message and moving no button
        const messages = [
          "🥺 please? say yes...",
          "💗 be my Valentine? I'll bring sweets!",
          "🌸 you're the one. pretty please?",
          "💕 my heart skips a beat for you...",
          "✨ forever waiting for your yes ✨",
          "🌷 won't you give me a chance?",
          "🎀 you + me = 💘"
        ];
        const msgIndex = (clickCount - 1) % messages.length;
        const beggingMsg = messages[msgIndex];
        
        const containerDiv = document.createElement('div');
        containerDiv.className = 'container';
        containerDiv.innerHTML = `
          <h2 style="color:#89495c;">${beggingMsg}</h2>
          <div style="font-size: 3rem; line-height:1.2;">🥺💝</div>
          <div class="button-group" id="begButtonGroup" style="position: relative; min-height: 160px; width: 100%;">
            <button class="btn btn-yes" id="yesBtnBeg" style="z-index: 20;">Yes 🩷</button>
            <button class="btn btn-no move-away" id="noBtnBeg" style="position: absolute; left: 60%; top: 30%; transition: all 0.18s ease; z-index: 15;">No 💔</button>
          </div>
          <span style="color:#b86b77; margin-top: 1rem;">(the no button is shy...)</span>
        `;
        
        appEl.innerHTML = '';
        appEl.appendChild(containerDiv);
        
        const yesBtn = document.getElementById('yesBtnBeg');
        const noBtn = document.getElementById('noBtnBeg');
        
        if (yesBtn) yesBtn.addEventListener('click', function(e) {
          playClickSound();
          handleYesFromAnyPage();
        });
        
        const moveNoButton = function() {
            const parent = document.getElementById('begButtonGroup');
            const yesBtn = document.getElementById('yesBtnBeg');

            if (!parent || !yesBtn || !noBtn) return;

            const yesRect = yesBtn.getBoundingClientRect();
            const parentRect = parent.getBoundingClientRect();
            const noRect = noBtn.getBoundingClientRect();

            const maxX = parent.clientWidth - noRect.width;
            const maxY = parent.clientHeight - noRect.height;

            let x, y;
            let attempts = 0;
            const maxAttempts = 50;

            const yesLeft = yesRect.left - parentRect.left;
            const yesTop = yesRect.top - parentRect.top;
            const yesRight = yesRect.right - parentRect.left;
            const yesBottom = yesRect.bottom - parentRect.top;

            do {
              x = Math.random() * maxX;
              y = Math.random() * maxY;
              attempts++;
              if (attempts > maxAttempts) {
                  x = 5; y = 5; // fallback
                  break;
              }
            } while (
              x < yesRight && x + noRect.width > yesLeft &&
              y < yesBottom && y + noRect.height > yesTop
            );

            noBtn.style.left = x + 'px';
            noBtn.style.top = y + 'px';
        }

        if (noBtn) {
          noBtn.addEventListener('mouseenter', moveNoButton);
          noBtn.addEventListener('click', function(e) {
            e.preventDefault();
            moveNoButton();

            currentState.noClickCount += 1;
            const msgIndex = (currentState.noClickCount - 1) % messages.length;
            const beggingMsg = messages[msgIndex];
            const h2 = containerDiv.querySelector('h2');
            if (h2) {
                h2.textContent = beggingMsg;
            }
          });

          // Add touch gesture for mobile: swipe to move No button
          let startX, startY;
          noBtn.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
          });

          noBtn.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touchX = e.touches[0].clientX;
            const touchY = e.touches[0].clientY;
            const deltaX = touchX - startX;
            const deltaY = touchY - startY;

            const parent = document.getElementById('begButtonGroup');
            const noRect = noBtn.getBoundingClientRect();
            const parentRect = parent.getBoundingClientRect();

            let newLeft = parseFloat(noBtn.style.left || '60%') + (deltaX / parentRect.width) * 100;
            let newTop = parseFloat(noBtn.style.top || '30%') + (deltaY / parentRect.height) * 100;

            newLeft = Math.max(0, Math.min(100 - (noRect.width / parentRect.width) * 100, newLeft));
            newTop = Math.max(0, Math.min(100 - (noRect.height / parentRect.height) * 100, newTop));

            noBtn.style.left = newLeft + '%';
            noBtn.style.top = newTop + '%';

            startX = touchX;
            startY = touchY;
          });
        }
      }

      // ------- HANDLE YES (from ANY page) -> trigger confetti and go to gift selection -------
      function handleYesFromAnyPage() {
        // Trigger confetti animation
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        currentState.pageType = 'giftPage';
        currentState.selectedGift = null;
        render();
      }

      // ------- GIFT SELECTION PAGE with 3 options, thank you + image -------
      function renderGiftSelection() {
        setFavicon('happy');
        const giftHtml = `
          <div class="container">
            <h1 style="font-size: 2.2rem;">💘 you said YES! 💘</h1>
            <div class="girly-sub" style="margin-bottom: 0.5rem;">pick a little gift from me</div>

            <div class="gift-grid" id="giftGrid">
              <div class="gift-card" data-gift="flower">
                <span class="gift-emoji">🌸🌹</span>
                <span class="gift-title">Flower</span>
              </div>
              <div class="gift-card" data-gift="chocolate">
                <span class="gift-emoji">🍫🍬</span>
                <span class="gift-title">Chocolate</span>
              </div>
              <div class="gift-card" data-gift="heart">
                <span class="gift-emoji">💝❤️</span>
                <span class="gift-title">Heart</span>
              </div>
            </div>

            <div id="selectedGiftDisplay" class="selected-gift-area ${currentState.selectedGift ? '' : 'hidden'}">
              <div id="giftImageContainer" style="display: flex; flex-direction: column; align-items: center; gap: 0.8rem;">
                <!-- dynamic image based on selection -->
                <img id="giftImg" class="gift-image" src="" alt="gift" style="display: none;">
                <div id="giftEmojiFallback" style="font-size: 4rem;"></div>
                <div class="thank-message" id="thankMessage">Thank you for accepting my invitation! See you soon.</div>
              </div>
            </div>
          </div>
        `;
        appEl.innerHTML = giftHtml;

        // attach gift card events
        const cards = document.querySelectorAll('.gift-card');
        cards.forEach(card => {
          card.addEventListener('click', (e) => {
            playClickSound();
            const gift = card.dataset.gift; // flower, chocolate, heart
            currentState.selectedGift = gift;
            showGiftSelection(gift);
          });
        });

        // if already selected (unlikely but just in case)
        if (currentState.selectedGift) {
          showGiftSelection(currentState.selectedGift);
        }

        // Add smooth transition
        appEl.classList.add('page-enter');
        setTimeout(() => {
          appEl.classList.add('page-enter-active');
        }, 10);
      }

      function showGiftSelection(giftType) {
        const displayDiv = document.getElementById('selectedGiftDisplay');
        const imgEl = document.getElementById('giftImg');
        const emojiFallback = document.getElementById('giftEmojiFallback');
        const thankMsg = document.getElementById('thankMessage');
        
        if (displayDiv.classList.contains('hidden')) displayDiv.classList.remove('hidden');
        
        // set image: from images folder. Use .png
        let imagePath = '';
        let emoji = '';
        if (giftType === 'flower') {
          imagePath = './images/flower.png';
          emoji = '🌹🌸';
        } else if (giftType === 'chocolate') {
          imagePath = './images/chocolate.png';
          emoji = '🍫🍬';
        } else if (giftType === 'heart') {
          imagePath = './images/heart.png';
          emoji = '💖💕';
        }
        
        // try to load image, fallback emoji
        imgEl.src = imagePath;
        imgEl.style.display = 'inline-block';
        imgEl.alt = `${giftType} illustration`;
        emojiFallback.style.display = 'none';
        
        // if image error, show emoji fallback
        imgEl.onerror = function() {
          imgEl.style.display = 'none';
          emojiFallback.style.display = 'block';
          emojiFallback.textContent = emoji;
        };
        
        // Add "Read Love Letter" button after gift selection
        if (thankMsg && !document.getElementById('loveLetterBtn')) {
          const loveLetterBtn = document.createElement('button');
          loveLetterBtn.id = 'loveLetterBtn';
          loveLetterBtn.className = 'btn btn-yes';
          loveLetterBtn.style.marginTop = '1rem';
          loveLetterBtn.textContent = 'Read My Love Letter 💌';
          loveLetterBtn.addEventListener('click', () => {
            playClickSound();
            currentState.pageType = 'loveLetterPage';
            render();
n          });
          thankMsg.parentNode.appendChild(loveLetterBtn);
        }
      }

      // ------- LOVE LETTER PAGE -------
      function renderLoveLetter() {
        const selectedGift = currentState.selectedGift;
        let loveLetterContent = '';

        if (selectedGift === 'flower') {
          loveLetterContent = `
            <p>My dearest Caroline, just like this beautiful flower, you bring color and joy to my every day. Your presence in my life is like a blooming garden, full of wonder and beauty.</p>
            <p>Every petal reminds me of your gentle nature, and every stem of your strength. I cherish you more than words can express.</p>
            <p>Happy Valentine's Day, my flower. You are the bloom of my heart. 🌸❤️</p>
            <p>Forever yours,<br>Your Valentine DONG ❤️</p>
          `;
        } else if (selectedGift === 'chocolate') {
          loveLetterContent = `
            <p>Sweet Caroline, you are the sweetest thing in my life, even sweeter than the finest chocolate. Your love melts my heart and fills me with warmth.</p>
            <p>Your smile is like the first bite of a perfect chocolate bar – pure bliss. Every moment with you is indulgent and delightful.</p>
            <p>Happy Valentine's Day, my chocolate dream. You are the treat of my life. 🍫❤️</p>
            <p>Forever yours,<br>Your Valentine DONG ❤️</p>
          `;
        } else {
          loveLetterContent = `
            <p>From the moment I first saw you my Caroline, I knew there was something special about you. Your smile lights up my world, and your laughter is the sweetest music to my ears.</p>
            <p>Every day with you feels like a new adventure, filled with joy, love, and endless possibilities. You make me want to be a better person, to cherish every moment, and to love with all my heart.</p>
            <p>Thank you for being you – for your kindness, your strength, and your beautiful soul. I promise to always be there for you, to support you, to make you laugh, and to love you unconditionally.</p>
            <p>Happy Valentine's Day, my love. You are my everything. ❤️</p>
            <p>Forever yours,<br>Your Valentine DONG ❤️</p>
          `;
        }

        const loveLetterHtml = `
          <div class="container">
            <div class="love-letter">
              <h1>My Dearest Valentine 💌</h1>
              <div class="love-letter-content">
                ${loveLetterContent}
                <div class="image-overlay" id="imageOverlay">
                  <img src="./pictures/1.jpeg" alt="Memory 1" class="overlay-image active">
                  <img src="./pictures/2.jpeg" alt="Memory 2" class="overlay-image">
                  <img src="./pictures/3.jpeg" alt="Memory 3" class="overlay-image">
                  <img src="./pictures/4.jpeg" alt="Memory 4" class="overlay-image">
                  <img src="./pictures/5.jpeg" alt="Memory 5" class="overlay-image">
                  <img src="./pictures/6.jpeg" alt="Memory 6" class="overlay-image">
                  <img src="./pictures/7.jpeg" alt="Memory 7" class="overlay-image">
                  <img src="./pictures/8.jpeg" alt="Memory 8" class="overlay-image">
                  <img src="./pictures/9.jpeg" alt="Memory 9" class="overlay-image">
                  <img src="./pictures/10.jpeg" alt="Memory 10" class="overlay-image">
                </div>
              </div>
            </div>
            <button class="btn btn-yes" id="backToGiftBtn" style="margin-top: 2rem;">Back to Gifts 💝</button>
          </div>
        `;
        appEl.innerHTML = loveLetterHtml;

        // Auto-play music
        const bgMusic = document.getElementById('bgMusic');
        bgMusic.play().catch(e => console.log('Audio play failed:', e));

        // Add music toggle button
        const musicToggle = document.createElement('button');
        musicToggle.className = 'music-toggle';
        musicToggle.innerHTML = '🔇';
        musicToggle.title = 'Toggle Music';
        document.body.appendChild(musicToggle);

        let musicPlaying = true;

        musicToggle.addEventListener('click', () => {
          if (musicPlaying) {
            bgMusic.pause();
            musicToggle.innerHTML = '🔇';
          } else {
            bgMusic.play().catch(e => console.log('Audio play failed:', e));
            musicToggle.innerHTML = '🎵';
          }
          musicPlaying = !musicPlaying;
        });

        // Image slideshow
        const images = document.querySelectorAll('.overlay-image');
        let currentImageIndex = 0;

        function showNextImage() {
          images[currentImageIndex].classList.remove('active');
          currentImageIndex = (currentImageIndex + 1) % images.length;
          images[currentImageIndex].classList.add('active');
        }

        // Change image every 3 seconds
        setInterval(showNextImage, 3000);

        // Attach back button event
        const backBtn = document.getElementById('backToGiftBtn');
        if (backBtn) {
          backBtn.addEventListener('click', () => {
            playClickSound();
            bgMusic.pause(); // Stop music when leaving
            currentState.pageType = 'giftPage';
            render();
          });
        }
      }

      // ------- initial render: landing page -------
      render();
    })();
