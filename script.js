document.addEventListener('DOMContentLoaded', () => {

    // --- 0. Custom Loading & Synthesizer Setup ---
    let audioCtx = null;
    let isMuted = false;

    function playBeep(freq = 400, type = 'sine', duration = 0.1) {
        if (isMuted) return;
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
        osc.stop(audioCtx.currentTime + duration);
    }

    function playSuccessChime() {
        if(isMuted) return;
        playBeep(440, 'triangle', 0.2);
        setTimeout(() => playBeep(554, 'triangle', 0.2), 150);
        setTimeout(() => playBeep(659, 'triangle', 0.5), 300);
    }

    // Realistic Pouring Synthesizer! (White Noise + LFO Filter)
    function playPouringSound(duration = 1.0) {
        if (isMuted) return;
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        const bufferSize = audioCtx.sampleRate * duration;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1; // pure white noise
        
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        
        // Lowpass filter to muffle noise into liquid splashing sound
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, audioCtx.currentTime); 
        filter.frequency.linearRampToValueAtTime(1400, audioCtx.currentTime + duration); // Pitch increases as cup fills!
        
        // LFO (Oscillator) to create "bubbling/splashing" rapid modulations
        const lfo = audioCtx.createOscillator();
        lfo.type = 'sine'; lfo.frequency.value = 18;
        const lfoGain = audioCtx.createGain(); lfoGain.gain.value = 300;
        lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
        
        // Volume fade-ins
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime + duration - 0.2);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + duration);
        
        noise.connect(filter); filter.connect(gainNode); gainNode.connect(audioCtx.destination);
        lfo.start(); noise.start();
        lfo.stop(audioCtx.currentTime + duration); noise.stop(audioCtx.currentTime + duration);
    }

    // Splashing/Spilling Synthesizer (Short decay noise)
    function playSplashSound() {
        if (isMuted) return;
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const duration = 0.5;
        const bufferSize = audioCtx.sampleRate * duration;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3000, audioCtx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + duration);
        
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(1.0, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        
        noise.connect(filter); filter.connect(gainNode); gainNode.connect(audioCtx.destination);
        noise.start();
        noise.stop(audioCtx.currentTime + duration);
    }

    // Relaxing ASMR "Creamy" Keyboard Synthesizer
    function playTypingSound() {
        if (isMuted) return;
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        const duration = 0.06;
        const now = audioCtx.currentTime;
        
        // 1. Muffled Plastic Tap (Lowpassed Noise)
        const bufferSize = audioCtx.sampleRate * duration;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass'; // Smooths away harshness
        filter.frequency.value = 1200; // Only low, satisfying frequencies
        
        const noiseGain = audioCtx.createGain();
        noiseGain.gain.setValueAtTime(0.4, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        noise.connect(filter); filter.connect(noiseGain); noiseGain.connect(audioCtx.destination);
        noise.start(); noise.stop(now + duration);
        
        // 2. Soft Keyboard Thump (Sine, low pitch)
        const osc = audioCtx.createOscillator();
        const oscGain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140 + Math.random()*15, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + duration);
        oscGain.gain.setValueAtTime(0.9, now); // Deep bass hit
        oscGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        osc.connect(oscGain); oscGain.connect(audioCtx.destination);
        osc.start(); osc.stop(now + duration);
    }

    const soundToggle = document.getElementById('sound-toggle');
    soundToggle.addEventListener('click', () => {
        isMuted = !isMuted;
        soundToggle.classList.toggle('muted');
        if(!isMuted && !audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        playBeep(800, 'sine', 0.1);
    });

    // Loader
    setTimeout(() => {
        const loader = document.getElementById('loader');
        const mainContent = document.getElementById('main-content');
        const mainUi = document.getElementById('main-ui');
        loader.style.opacity = '0'; loader.style.visibility = 'hidden';
        mainContent.style.opacity = '1';
        mainUi.style.opacity = '1'; 
        setTimeout(typeEffect, 500);
        setTimeout(() => loader.remove(), 800);
    }, 1500);

    // --- 1. Custom GSAP Cursor ---
    gsap.registerPlugin(ScrollTrigger);
    const cursorDot = document.getElementById('cursor-dot');
    const cursorFollower = document.getElementById('cursor-follower');
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX; mouseY = e.clientY;
        gsap.to(cursorDot, { x: mouseX, y: mouseY, duration: 0.1 });
        gsap.to(cursorFollower, { x: mouseX, y: mouseY, duration: 0.5, ease: "power2.out" });
    });

    document.querySelectorAll('section').forEach(sec => {
        sec.addEventListener('mouseenter', () => {
            const cursorType = sec.dataset.cursor;
            cursorFollower.style.borderRadius = cursorType === 'glitch' ? '0%' : '50%';
            cursorFollower.style.borderColor = cursorType === 'code' ? 'var(--accent-green)' : 
                                              cursorType === 'glitch' ? 'var(--accent-pink)' : 
                                              cursorType === 'coffee' ? '#d4a373' : 'var(--accent-purple)';
        });
    });

    // --- 2. Rain Canvas Effect ---
    const rc = document.getElementById('rain-canvas');
    if (rc) {
        const ctx = rc.getContext('2d');
        rc.width = window.innerWidth;
        rc.height = window.innerHeight;
        let drops = [];
        for(let i=0; i<150; i++) {
            drops.push({
                x: Math.random() * rc.width,
                y: Math.random() * rc.height,
                len: Math.random() * 20 + 10,
                speed: Math.random() * 10 + 15
            });
        }
        function drawRain() {
            ctx.clearRect(0,0,rc.width,rc.height);
            ctx.strokeStyle = "rgba(0, 240, 255, 0.4)";
            ctx.lineWidth = 1;
            ctx.lineCap = "round";
            ctx.beginPath();
            for(let i=0; i<drops.length; i++){
                let p = drops[i];
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x + p.len * 0.2, p.y + p.len);
                p.y += p.speed;
                p.x += p.speed * 0.2;
                if(p.y > rc.height) { p.y = -20; p.x = Math.random() * rc.width; }
            }
            ctx.stroke();
            requestAnimationFrame(drawRain);
        }
        drawRain();
        window.addEventListener('resize', () => { rc.width = window.innerWidth; rc.height = window.innerHeight; });
    }

    // --- 3. 3D Code Background ---
    const canvas3DContainer = document.getElementById('canvas-3d-background');
    const codeSymbols = ['< >', '{ }', '[ ]', '();', '/*', '#', '=>', '&&'];
    for (let i = 0; i < 30; i++) {
        const el = document.createElement('div');
        el.className = 'floating-3d-element';
        el.textContent = codeSymbols[Math.floor(Math.random() * codeSymbols.length)];
        el.style.left = `${Math.random() * 100}vw`; el.style.top = `${Math.random() * 100}vh`;
        el.style.color = ['#00f0ff', '#b026ff', '#00ff66', '#ff0055'][Math.floor(Math.random() * 4)];
        canvas3DContainer.appendChild(el);

        gsap.to(el, {
            y: `+=${Math.random() * 200 + 100}`, x: `+=${Math.random() * 100 - 50}`,
            rotationX: Math.random() * 360, rotationY: Math.random() * 360,
            duration: Math.random() * 20 + 10, repeat: -1, yoyo: true, ease: "sine.inOut"
        });
        gsap.to(el, {
            scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1 },
            y: (Math.random() > 0.5 ? "-" : "+") + "300", z: Math.random() * -1000 + 500
        });
    }

    // --- 4. Typing Animation ---
    const typingText = document.getElementById('typing-text');
    const textToType = '<h1>Hello World!</h1>';
    let charIndex = 0;
    function typeEffect() {
        if (charIndex < textToType.length) {
            typingText.textContent += textToType.charAt(charIndex);
            
            // Play mechanical clack for every character except spaces
            if (textToType.charAt(charIndex) !== ' ') {
                playTypingSound();
            }
            
            charIndex++;
            setTimeout(typeEffect, 80 + Math.random() * 120); // Much slower, relaxed ASMR speed
        }
    }

    // --- 5. Scroll Tracking & Character Avatar updates ---
    const progressBar = document.getElementById('scroll-progress');
    const sections = document.querySelectorAll('section');
    const labels = document.querySelectorAll('.tracker-labels span');
    const fStatus = document.getElementById('funny-status');
    const avatarEmoji = document.getElementById('avatar-emoji');
    const avatarMsg = document.getElementById('avatar-msg');

    const statuses = [
        `"Whoa, I center a div!"`, `"Why did changing a margin break the header?"`,
        `"StackOverflow down. I am doomed. 🌧️"`, `"My blood type is now Espresso ☕"`, `"Ready for Prod. (Maybe)"`
    ];
    const avatarStates = [
        { emoji: '😄', text: 'Excited!' }, { emoji: '🤔', text: 'Confused.' },
        { emoji: '😵', text: 'Frustrated!' }, { emoji: '☕', text: 'Caffeinated.' },
        { emoji: '😎', text: 'PRO DEV.' }
    ];

    window.addEventListener('scroll', () => {
        const scrollPx = document.documentElement.scrollTop;
        const heightM = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        progressBar.style.width = (scrollPx / heightM) * 100 + '%';

        sections.forEach((sec, i) => {
            const rect = sec.getBoundingClientRect();
            if(rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
                labels.forEach(l => l.classList.remove('active'));
                if(labels[i]) labels[i].classList.add('active');
                fStatus.textContent = statuses[i] || "";

                if (avatarStates[i]) {
                    avatarEmoji.textContent = avatarStates[i].emoji;
                    avatarMsg.textContent = avatarStates[i].text;
                }
                document.body.className = sec.dataset.theme || '';
            }
        });
    });

    // --- 6. Effects Dock & VFX logic ---
    const stressSlider = document.getElementById('stress-slider');
    const stressValue = document.getElementById('stress-value');
    let stressShakeTimeout;
    
    stressSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        stressValue.textContent = val + '%';
        if(val > 80) {
            document.body.classList.add('jittery');
            clearTimeout(stressShakeTimeout);
            // Cap continuous shaking to 3.5 seconds!
            stressShakeTimeout = setTimeout(() => {
                document.body.classList.remove('jittery');
            }, 3500);
        } else {
            document.body.classList.remove('jittery');
        }
    });

    const vfxOverlay = document.getElementById('vfx-overlay');

    document.getElementById('btn-learn-css').addEventListener('click', () => {
        playBeep(200, 'sawtooth', 0.5);
        document.body.classList.add('css-chaos');
        setTimeout(() => document.body.classList.remove('css-chaos'), 2000);
        stressSlider.value = Math.min(parseInt(stressSlider.value) + 20, 100);
        stressSlider.dispatchEvent(new Event('input'));
    });

    document.getElementById('btn-learn-js').addEventListener('click', () => {
        playBeep(300, 'square', 0.1);
        const alertBox = document.createElement('div');
        alertBox.className = 'glass-panel text-shake';
        alertBox.style.padding = '3rem';
        alertBox.style.fontSize = '2rem';
        alertBox.style.color = 'var(--accent-pink)';
        alertBox.style.zIndex = '10005';
        alertBox.style.pointerEvents = 'auto';
        alertBox.style.cursor = 'pointer';
        alertBox.innerHTML = `<strong>[object Object]</strong><br><span style="font-size:1rem;color:#888;">(Click to dismiss)</span>`;
        vfxOverlay.appendChild(alertBox);
        
        avatarEmoji.textContent = '🤯';
        avatarMsg.textContent = 'WHAT IS OBJECT?';

        alertBox.addEventListener('click', () => {
            alertBox.remove();
            playBeep(600, 'sine', 0.1);
        });
        
        stressSlider.value = Math.min(parseInt(stressSlider.value) + 30, 100);
        stressSlider.dispatchEvent(new Event('input'));
    });

    document.getElementById('btn-deadline').addEventListener('click', () => {
        playBeep(100, 'sawtooth', 1);
        document.body.classList.add('panic-mode');
        
        avatarEmoji.textContent = '💀';
        avatarMsg.textContent = 'PRODUCTION BROKE';

        const flash = document.createElement('div');
        flash.style.position = 'fixed'; flash.style.top = '0'; flash.style.left = '0';
        flash.style.width = '100vw'; flash.style.height = '100vh';
        flash.style.backgroundColor = 'rgba(255, 0, 50, 0.4)';
        flash.style.zIndex = '9999'; flash.style.pointerEvents = 'none';
        flash.className = 'panic-mode';
        vfxOverlay.appendChild(flash);
        
        stressSlider.value = 100;
        stressSlider.dispatchEvent(new Event('input'));

        setTimeout(() => {
            document.body.classList.remove('panic-mode');
            flash.remove();
        }, 3000);
    });

    // --- 7. Event Popups ---
    const toastMsgs = [
        "⚠️ Stack Overflow opened in new tab", "✔️ Copied code without understanding",
        "✔️ Commented out code to fix issue.", "🔥 Git commit '-'", "😭 404: Motivation Not Found"
    ];
    let lastToastScroll = 0;
    window.addEventListener('scroll', () => {
        if(Math.abs(window.scrollY - lastToastScroll) > 800) { 
            if(Math.random() > 0.5) showToast(toastMsgs[Math.floor(Math.random()*toastMsgs.length)]);
            lastToastScroll = window.scrollY;
        }
    });

    function showToast(msg) {
        const c = document.getElementById('toast-container');
        const t = document.createElement('div');
        t.className = 'toast'; t.textContent = msg;
        c.appendChild(t);
        playBeep(600, 'sine', 0.1);
        setTimeout(() => { t.style.opacity=0; setTimeout(()=>t.remove(), 500); }, 3000);
    }

    // --- 8. Error Array ---
    const errBtn = document.getElementById('generate-error-btn');
    const errorList = document.getElementById('error-list');
    errBtn.addEventListener('click', () => {
        // Speech Synthesis Effect! 🗣️
        if (!isMuted) {
            const utterance = new SpeechSynthesisUtterance("Error found.");
            utterance.rate = 1.2;
            utterance.pitch = 0.8;
            window.speechSynthesis.speak(utterance);
        }

        playBeep(300, 'sawtooth', 0.1);
        document.body.classList.remove('flicker-screen');
        void document.body.offsetWidth;
        document.body.classList.add('flicker-screen');
        setTimeout(() => document.body.classList.remove('flicker-screen'), 400);

        const errEl = document.createElement('div'); errEl.className = 'err-msg';
        errEl.textContent = `> Uncaught TypeError: Expected skill, found copy-paste.`;
        errorList.appendChild(errEl);
        document.getElementById('error-console').scrollTop = document.getElementById('error-console').scrollHeight;
        
        stressSlider.value = Math.min(parseInt(stressSlider.value) + 15, 100);
        stressSlider.dispatchEvent(new Event('input'));
        
        avatarEmoji.textContent = '🤬';
        avatarMsg.textContent = 'WHY?!';
    });

    // --- 9. NEW Coffee Machine Pouring Animation ---
    // 8. Coffee Station Dispenser 
    let isPouring = false;
    let eVal = 10;
    const coffeeStream = document.getElementById('coffee-stream');
    const cSurface3d = document.getElementById('coffee-surface-3d');
    const energyEl = document.getElementById('energy-percentage');

    document.getElementById('drink-coffee').addEventListener('click', () => {
        if (isPouring) return;
        
        if (eVal >= 100) {
            isPouring = true;
            document.getElementById('coffee-msg').textContent = "OVERFLOW WARNING!";
            document.getElementById('coffee-msg').style.color = "var(--accent-pink)";
            
            coffeeStream.classList.add('pouring');
            playPouringSound(0.5); // shorter aggressive pour sound

            setTimeout(() => {
                const spill = document.createElement('div');
                spill.className = 'coffee-spill';
                document.querySelector('.flat-coffee-machine').appendChild(spill);
                
                playSplashSound();
                showToast("DRINK IT FIRST THEN CAME AGAIN TO REFUEL YOUR ENERGY");
                
                avatarEmoji.textContent = '🤬';
                avatarMsg.textContent = 'MESSY!';

                setTimeout(() => {
                    coffeeStream.classList.remove('pouring');
                    setTimeout(() => spill.remove(), 1000); // cleanup splat
                    document.getElementById('coffee-msg').textContent = "Machine is idle.";
                    document.getElementById('coffee-msg').style.color = "";
                    isPouring = false;
                }, 500); 
            }, 400); // wait for visually connecting to brim
            return;
        }

        isPouring = true;
        document.getElementById('coffee-msg').textContent = "Machine is dispensing...";
        
        // 1. Start the pour stream animation
        coffeeStream.classList.add('pouring');
        playPouringSound(0.8); // ☕ Realistic synth pour sound!
        
        // 2. Wait for liquid to reach cup, then raise surface
        setTimeout(() => {
            eVal = Math.min(eVal + 30, 100); // Caps exactly at 100%
            energyEl.textContent = eVal + '%';
            
            cSurface3d.classList.remove('empty');
            cSurface3d.style.opacity = '1';
            cSurface3d.style.height = `${eVal}%`; // Fill mathematically
            
            playBeep(800, 'triangle', 0.05); setTimeout(()=>playBeep(1200,'sine', 0.1), 50); // small splash clink
            
            avatarEmoji.textContent = '☕';
            avatarMsg.textContent = 'NECTAR!';
            
            stressSlider.value = Math.max(parseInt(stressSlider.value) - 15, 0);
            stressSlider.dispatchEvent(new Event('input'));
            
            // 3. Stop pouring and reset logic
            setTimeout(() => { 
                coffeeStream.classList.remove('pouring');
                document.getElementById('coffee-msg').textContent = "Machine is idle.";
                isPouring = false;
            }, 400);
        }, 400);
    });

    // --- 10. Easter Eggs ---
    let eTicks = 0;
    document.querySelector('.easter-hello').addEventListener('click', () => {
        eTicks++;
        if(eTicks === 5) {
            document.body.classList.add('panic-mode');
            showToast("👾 GLITCH MODE ACTIVATED");
            playBeep(100, 'sawtooth', 1);
        }
    });

    let keys = "";
    const konami = "arrowuparrowuparrowdownarrowdownarrowleftarrowrightarrowleftarrowrightba";
    window.addEventListener('keydown', (e) => {
        keys += e.key.toLowerCase();
        if(keys.length > 50) keys = keys.substring(20);
        if(keys.includes("fixbug")) {
            showToast("No bugs found. You are perfect. ⭐");
            avatarEmoji.textContent = '👼';
            avatarMsg.textContent = 'FLAWLESS';
            keys = "";
        }
        if(keys.includes(konami)) {
            showToast("👑 GOD MODE DEVELOPER UNLOCKED");
            playSuccessChime();
            avatarEmoji.textContent = '👑';
            avatarMsg.textContent = 'GOD MODE';
            keys = "";
        }
    });

    // --- 11. GSAP General Animations ---
    gsap.utils.toArray('.reveal').forEach(sec => {
        gsap.from(sec.querySelector('.content'), {
            scrollTrigger: { trigger: sec, start: "top 80%", toggleActions: "play none none reverse" },
            y: 50, opacity: 0, duration: 1
        });
    });
    
    document.querySelectorAll('.hover-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const r = card.getBoundingClientRect();
            const x = e.clientX - r.left, y = e.clientY - r.top;
            const rx = ((y - r.height/2) / (r.height/2)) * -12;
            const ry = ((x - r.width/2) / (r.width/2)) * 12;
            gsap.to(card, { rotationX: rx, rotationY: ry, scale: 1.05, duration: 0.1 });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, { rotationX: 0, rotationY: 0, scale: 1, duration: 0.5 });
        });
    });

    // --- 12. NEW: Card Minigames and Interactions ---
    
    document.getElementById('card-html').addEventListener('click', () => {
        playBeep(300, 'square', 0.1);
        document.body.classList.add('modal-open', 'jittery'); // Start shake immediately
        
        setTimeout(() => {
            document.body.classList.remove('jittery'); // Stop shake after 2s
            
            const overlay = document.createElement('div');
            overlay.className = 'custom-modal-overlay cursor-brackets';
            
            const modal = document.createElement('div');
            modal.className = 'custom-modal active';
            modal.innerHTML = `
                <span class="modal-close" style="z-index:20;">&times;</span>
                <div class="laughing-emoji" id="html-emoji">🤣</div>
                <h2 class="neon-text" style="color: var(--accent-pink); font-size: 2rem; margin-top: 0;">FATAL ERROR</h2>
                <p style="font-family: 'Fira Code', monospace; line-height: 1.5; margin-bottom: 1.5rem; color: #fff;">
                   You forgot to close a <strong>&lt;div&gt;</strong>.<br>
                   The DOM tree is broken. You must apologize to the Browser.
                </p>
                <div id="html-btns" style="display:flex; flex-direction:column; gap: 10px;">
                   <button class="glass-btn primary hover-bounce" id="btn-sorry">I am deeply sorry, please fix it! 😭</button>
                   <button class="glass-btn hover-bounce" id="btn-refuse" style="color:var(--accent-pink); border-color:var(--accent-pink); background: rgba(255,0,0,0.1);">I refuse! It's valid HTML5.</button>
                </div>
                <p id="html-reaction" style="margin-top: 1rem; font-family: 'Fira Code', monospace; font-size: 0.9rem; min-height: 20px; color: var(--accent-pink);"></p>
            `;
            
            overlay.appendChild(modal);
            document.body.appendChild(overlay);
            
            setTimeout(() => overlay.style.opacity = '1', 10);
            
            overlay.querySelector('.modal-close').addEventListener('click', () => closeHTML(overlay));
            
            const reactionTxt = modal.querySelector('#html-reaction');
            const emoji = modal.querySelector('#html-emoji');
            const btnsBox = modal.querySelector('#html-btns');
            
            modal.querySelector('#btn-refuse').addEventListener('click', () => {
                playBeep(200, 'sawtooth', 0.3);
                reactionTxt.textContent = "The W3C Consortium has noted your arrogance.";
                reactionTxt.style.color = "var(--accent-pink)";
                emoji.textContent = "😡";
                emoji.style.animation = "mildShake 0.1s infinite";
                document.body.classList.add('panic-mode');
                
                setTimeout(() => document.body.classList.remove('panic-mode'), 3500);
            });

            modal.querySelector('#btn-sorry').addEventListener('click', () => {
                playSuccessChime();
                reactionTxt.textContent = "Apology accepted. Auto-closing </div> inserted.";
                reactionTxt.style.color = "#a8ffcc"; // Softer green
                emoji.textContent = "😎";
                emoji.style.animation = "none";
                emoji.style.transform = "scale(1.2)";
                
                document.body.classList.remove('panic-mode');
                
                btnsBox.innerHTML = '<button class="glass-btn hover-bounce" id="btn-close-html" style="background: #1a5a3a; color: #a8ffcc; border: 1px solid #2e8b57;">Phew... Close Warning</button>';
                btnsBox.querySelector('#btn-close-html').addEventListener('click', () => closeHTML(overlay));
                
                avatarEmoji.textContent = '😅';
                avatarMsg.textContent = 'Forgiven!';
            });

            function closeHTML(ov) {
                ov.style.opacity = '0';
                document.body.classList.remove('panic-mode', 'modal-open');
                setTimeout(() => ov.remove(), 300);
            }
        }, 2000); // 2 second screen shake delay!
    });

    // CSS Card Interaction: The Centering Challenge
    document.getElementById('card-css').addEventListener('click', () => {
        playBeep(400, 'sine', 0.1);
        document.body.classList.add('modal-open');
        
        const overlay = document.createElement('div');
        overlay.className = 'custom-modal-overlay';
        overlay.innerHTML = `
            <div style="width: 100vw; height: 100vh; position: relative;">
                <div style="position: absolute; top: 10%; left: 50%; transform: translateX(-50%); text-align: center; z-index: 10005;">
                   <h2 style="color: white; text-shadow: 0 0 10px var(--accent-blue); font-size: 2rem;">The Centering Challenge</h2>
                   <p style="color: #ccc; font-family: monospace; font-size: 1.2rem;">Click the DIV below to center it. It's that simple.</p>
                   <button class="glass-btn primary hover-bounce" id="quit-css" style="margin-top: 1rem;">Give Up</button>
                </div>
                <div class="runaway-div" id="runaway">DIV</div>
            </div>
        `;
        document.body.appendChild(overlay);
        setTimeout(() => overlay.style.opacity = '1', 10);

        const runaway = overlay.querySelector('#runaway');
        const quitBtn = overlay.querySelector('#quit-css');
        
        runaway.style.left = '50%'; runaway.style.top = '50%';
        
        let clicks = 0;
        runaway.addEventListener('mousemove', () => {
            clicks++;
            playBeep(800 + Math.random()*400, 'sine', 0.05);
            const maxX = window.innerWidth - 80;
            const maxY = window.innerHeight - 80;
            runaway.style.transition = 'all 0.15s ease-out';
            runaway.style.left = Math.max(20, Math.random() * maxX) + 'px';
            runaway.style.top = Math.max(120, Math.random() * maxY) + 'px';
            runaway.style.transform = `rotate(${Math.random()*360}deg) scale(${0.5 + Math.random()})`;
            
            if(clicks > 8) {
                runaway.style.width = '20px'; runaway.style.height = '20px'; runaway.innerHTML = '';
            }
        });
        
        runaway.addEventListener('click', () => {
            playSuccessChime();
            showToast("Impossible! You actually clicked it!");
            closeCSS(overlay);
        });

        quitBtn.addEventListener('click', () => {
            playBeep(200, 'sawtooth', 0.5);
            showToast("Another developer defeated by CSS.");
            avatarEmoji.textContent = '😭';
            avatarMsg.textContent = 'JUST USE MARGIN-TOP!';
            closeCSS(overlay);
        });

        function closeCSS(ov) {
            ov.style.opacity = '0';
            document.body.classList.remove('modal-open');
            setTimeout(() => ov.remove(), 300);
        }
    });

    // JS Card Interaction: Error Spam
    document.getElementById('card-js').addEventListener('click', () => {
        playBeep(200, 'sawtooth', 0.1);
        document.body.classList.add('modal-open');
        
        document.body.style.overflow = 'hidden';
        const overlay = document.createElement('div');
        overlay.className = 'custom-modal-overlay';
        overlay.style.background = 'transparent';
        overlay.style.backdropFilter = 'none';
        document.body.appendChild(overlay);
        setTimeout(() => overlay.style.opacity = '1', 10);
        
        const msgs = [
            "Uncaught TypeError: undefined is not a function",
            "Cannot read properties of null (reading 'style')",
            "Expected ';', found 'console'",
            "ReferenceError: 'x' is not defined",
            "Maximum call stack size exceeded",
            "Uncaught (in promise) Error: Network Error",
            "Uncaught SyntaxError: Unexpected token '}'",
            "[object Object]"
        ];
        
        let alertsLeft = 3; // spawn 3 alerts logically
        
        function spawnAlert() {
            if (alertsLeft <= 0) return;
            const box = document.createElement('div');
            box.className = 'fake-js-alert';
            box.textContent = msgs[Math.floor(Math.random() * msgs.length)];
            
            const top = 15 + Math.random() * 70;
            const left = 10 + Math.random() * 70;
            box.style.top = top + '%'; box.style.left = left + '%';
            
            overlay.appendChild(box);
            playBeep(300 + Math.random()*200, 'square', 0.1);
            alertsLeft--;
            
            if (alertsLeft > 0) setTimeout(spawnAlert, 150 + Math.random() * 200);
            
            box.addEventListener('click', () => {
                box.remove();
                playBeep(600, 'sine', 0.05);
                if (overlay.children.length === 0) {
                    playSuccessChime();
                    showToast("JavaScript: The Good Parts ✨");
                    document.body.style.overflow = '';
                    document.body.classList.remove('modal-open');
                    overlay.remove();
                }
            });
        }
        
        spawnAlert();
    });

    // --- 13. Final WOW MOMENT ---
    let wowTriggered = false;
    ScrollTrigger.create({
        trigger: "#conclusion",
        start: "top 20%",
        onEnter: () => {
            if(wowTriggered) return;
            wowTriggered = true;
            
            const txt = document.getElementById('wow-text');
            const blk = document.getElementById('blackout');
            const fui = document.getElementById('final-ui');
            
            setTimeout(() => {
                txt.style.opacity = '1';
                txt.style.transform = 'scale(1)';
            }, 500);

            setTimeout(() => {
                blk.style.opacity = '0';
                setTimeout(() => blk.style.display = 'none', 2000);
                
                fui.style.opacity = '1';
                fui.style.transform = 'scale(1)';
                
                playSuccessChime();
                
                confetti({
                    particleCount: 300, spread: 150, zIndex: 10001,
                    origin: { y: 0.6 }, colors: ['#00f0ff', '#b026ff', '#00ff66', '#ff0055']
                });
                
                // 3D Quote Reveal Effect
                gsap.set('#ending-quote', { z: -1000, scale: 0.2, opacity: 0 });
                gsap.to('#ending-quote', {
                    z: 50, scale: 1, opacity: 1,
                    duration: 6, ease: "power2.out", delay: 1.5
                });
            }, 3500);
        }
    });

    document.getElementById('restart-btn').addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => location.reload(), 1000);
    });

    // 13. Interactive Hover on Final Quote
    const endingQuote = document.getElementById('ending-quote');
    if (endingQuote) {
        endingQuote.addEventListener('mousemove', (e) => {
            const r = endingQuote.getBoundingClientRect();
            const x = e.clientX - r.left, y = e.clientY - r.top;
            const rx = ((y - r.height/2) / (r.height/2)) * -15; // pitch
            const ry = ((x - r.width/2) / (r.width/2)) * 15;  // yaw
            gsap.to(endingQuote, { rotationX: rx, rotationY: ry, scale: 1.1, textShadow: "0 0 50px rgba(0,240,255,1)", duration: 0.1 });
        });
        endingQuote.addEventListener('mouseleave', () => {
            gsap.to(endingQuote, { rotationX: 0, rotationY: 0, scale: 1, textShadow: "0 0 20px rgba(0,240,255,0.6)", duration: 0.5 });
        });
    }

});
