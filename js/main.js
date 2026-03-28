/**
 * Igreen Energy | Telecom - Scripts principais
 * Ícones Lucide, animações ao scroll, menu móvel, formulário
 */

(function () {
  'use strict';

  // Inicializar ícones Lucide (após o script do Lucide carregar)
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Player de vídeo (Hero e Depoimentos) – controles customizados, suporta vários [data-video-shell]
  (function initVideoPlayers() {
    const shells = document.querySelectorAll('[data-video-shell]');
    shells.forEach(function (shell) {
      initVideoShell(shell);
    });

    function initVideoShell(shell) {
    const video = shell.querySelector('video');
    const overlayPlay = shell.querySelector('[data-video-play]');
    const btnToggle = shell.querySelector('[data-video-toggle]');
    const btnMute = shell.querySelector('[data-video-mute]');
    const btnFullscreen = shell.querySelector('[data-video-fullscreen]');
    const progress = shell.querySelector('[data-video-progress]');
    const volume = shell.querySelector('[data-video-volume]');
    const time = shell.querySelector('[data-video-time]');

    const iconPlay = shell.querySelector('[data-video-icon="play"]');
    const iconPause = shell.querySelector('[data-video-icon="pause"]');
    const iconVolOn = shell.querySelector('[data-video-icon="volOn"]');
    const iconVolOff = shell.querySelector('[data-video-icon="volOff"]');

    if (!video) return;

    let hideControlsTimeout = null;

    function clearHideTimeout() {
      if (hideControlsTimeout) {
        clearTimeout(hideControlsTimeout);
        hideControlsTimeout = null;
      }
    }

    function showControls(autoHide = true) {
      shell.classList.add('controls-visible');
      if (!autoHide) {
        clearHideTimeout();
        return;
      }
      clearHideTimeout();
      hideControlsTimeout = setTimeout(function () {
        if (!video.paused) {
          shell.classList.remove('controls-visible');
        }
      }, 2200);
    }

    // Estados iniciais (depoimentos: inicia mudo)
    const startMuted = shell.hasAttribute('data-video-start-muted');
    if (startMuted) {
      video.muted = true;
      video.volume = 1;
      if (volume) volume.value = '1';
    } else {
      video.muted = false;
      video.volume = 1;
      if (volume) volume.value = String(video.volume);
    }

    function fmtTime(seconds) {
      if (!Number.isFinite(seconds)) return '0:00';
      const s = Math.max(0, Math.floor(seconds));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return m + ':' + String(r).padStart(2, '0');
    }

    function setPlayingUI(isPlaying) {
      shell.classList.toggle('is-playing', isPlaying);
      if (iconPlay) iconPlay.classList.toggle('is-hidden', isPlaying);
      if (iconPause) iconPause.classList.toggle('is-hidden', !isPlaying);
    }

    function setMutedUI(isMuted) {
      if (iconVolOn) iconVolOn.classList.toggle('is-hidden', isMuted);
      if (iconVolOff) iconVolOff.classList.toggle('is-hidden', !isMuted);
    }

    function updateTimeUI() {
      if (!time) return;
      const cur = video.currentTime || 0;
      const dur = video.duration || 0;
      time.textContent = fmtTime(cur) + ' / ' + fmtTime(dur);
    }

    function updateProgressUI() {
      if (!progress) return;
      const dur = video.duration;
      if (!dur || !Number.isFinite(dur)) return;
      const pct = (video.currentTime / dur) * 100;
      progress.value = String(Math.max(0, Math.min(100, pct)));
    }

    async function safePlay() {
      try {
        await video.play();
      } catch (err) {
        // Se o navegador bloquear (ex.: sem gesto), o overlay continua visível
      }
    }

    function togglePlay() {
      if (video.paused) safePlay();
      else video.pause();
    }

    function toggleMute() {
      video.muted = !video.muted;
      setMutedUI(video.muted);
      if (volume && !video.muted && video.volume === 0) {
        video.volume = 1;
        volume.value = '1';
      }
    }

    async function toggleFullscreen() {
      const el = shell;
      const doc = document;
      try {
        if (doc.fullscreenElement) {
          await doc.exitFullscreen();
        } else if (el.requestFullscreen) {
          await el.requestFullscreen();
        }
      } catch (err) {
        // ignorar
      }
    }

    // Eventos do vídeo
    video.addEventListener('play', function () {
      setPlayingUI(true);
    });
    video.addEventListener('pause', function () {
      setPlayingUI(false);
      showControls(true);
    });
    video.addEventListener('volumechange', function () {
      setMutedUI(video.muted || video.volume === 0);
    });
    video.addEventListener('timeupdate', function () {
      updateProgressUI();
      updateTimeUI();
    });
    video.addEventListener('loadedmetadata', function () {
      updateProgressUI();
      updateTimeUI();
    });
    video.addEventListener('ended', function () {
      setPlayingUI(false);
      shell.classList.remove('is-playing');
      showControls(false);
    });

    // Interações
    if (overlayPlay) {
      overlayPlay.addEventListener('click', function () {
        // Primeira ação do usuário: depoimentos pode continuar mudo; hero tenta desmutar
        if (!startMuted) {
          video.muted = false;
          setMutedUI(false);
        }
        safePlay();
        showControls(true);
      });
    }

    if (btnToggle) btnToggle.addEventListener('click', function () {
      togglePlay();
      showControls(true);
    });
    if (btnMute) btnMute.addEventListener('click', function () {
      toggleMute();
      showControls(true);
    });
    if (btnFullscreen) btnFullscreen.addEventListener('click', function () {
      toggleFullscreen();
      showControls(false);
    });

    if (progress) {
      progress.addEventListener('input', function () {
        const dur = video.duration;
        if (!dur || !Number.isFinite(dur)) return;
        const pct = Number(progress.value) / 100;
        video.currentTime = dur * pct;
        showControls(true);
      });
    }

    if (volume) {
      volume.addEventListener('input', function () {
        const v = Number(volume.value);
        video.volume = Math.max(0, Math.min(1, v));
        if (video.volume > 0) video.muted = false;
        setMutedUI(video.muted || video.volume === 0);
        showControls(true);
      });
    }

    // Acessibilidade: espaço/enter no shell alterna play
    shell.addEventListener('mousemove', function () {
      if (!video.paused) {
        showControls(true);
      }
    });

    shell.addEventListener('mouseenter', function () {
      showControls(true);
    });

    shell.addEventListener('mouseleave', function () {
      if (!video.paused) {
        shell.classList.remove('controls-visible');
      }
    });

    shell.addEventListener('keydown', function (e) {
      const key = e.key;
      if (key === ' ' || key === 'Enter') {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input') return;
        e.preventDefault();
        togglePlay();
        showControls(true);
      }
      if (key === 'm' || key === 'M') {
        toggleMute();
        showControls(true);
      }
      if (key === 'f' || key === 'F') {
        toggleFullscreen();
        showControls(false);
      }
    });

    // Estado inicial
    setPlayingUI(!video.paused);
    setMutedUI(video.muted || video.volume === 0);
    updateTimeUI();

    // Autoplay: hero tenta com áudio (fallback mudo); depoimentos inicia mudo
    let autoplayTried = false;
    function tryAutoplay() {
      if (autoplayTried) return;
      autoplayTried = true;

      if (startMuted) {
        video.muted = true;
        setMutedUI(true);
        video.play().then(function () { setPlayingUI(true); }).catch(function () { setPlayingUI(false); });
        return;
      }

      video.muted = false;
      video.volume = 1;
      if (volume) volume.value = '1';

      video.play().then(function () {
        setPlayingUI(true);
        setMutedUI(false);
      }).catch(function () {
        video.muted = true;
        setMutedUI(true);
        video.play().then(function () { setPlayingUI(true); }).catch(function () { setPlayingUI(false); });
      });
    }

    video.addEventListener('canplay', tryAutoplay, { once: true });
    if (video.readyState >= 3) {
      tryAutoplay();
    }
    } // initVideoShell
  })();

  // Animações ao entrar na viewport
  const animateEls = document.querySelectorAll('.animate');
  if (animateEls.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.1 });
    animateEls.forEach(function (el) { observer.observe(el); });
  } else {
    animateEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  const header = document.getElementById('header');
  const navToggle = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-list');

  // Header com sombra ao rolar
  function onScroll() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu móvel
  if (navToggle && navList) {
    navToggle.addEventListener('click', function () {
      const isOpen = navList.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen);
      navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Fechar ao clicar em um link (exceto no trigger do dropdown no mobile)
    navList.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (link.classList.contains('nav-dropdown-trigger') && window.innerWidth <= 768) return;
        navList.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Abrir menu');
        document.body.style.overflow = '';
      });
    });

    // Menu suspenso Soluções: no mobile, clicar no trigger abre/fecha submenu
    var dropdownTrigger = navList.querySelector('.nav-dropdown-trigger');
    var dropdownParent = navList.querySelector('.nav-item-dropdown');
    if (dropdownTrigger && dropdownParent) {
      dropdownTrigger.addEventListener('click', function (e) {
        if (window.innerWidth <= 768) {
          e.preventDefault();
          dropdownParent.classList.toggle('is-open');
        }
      });
    }
  }

  // Smooth scroll para âncoras (fallback para navegadores sem suporte nativo)
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Formulário de contato - envio (estrutura; integrar com backend/WhatsApp depois)
  const form = document.getElementById('form-contato');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const nome = form.querySelector('#nome').value.trim();
      const telefone = form.querySelector('#telefone').value.trim();
      const interesse = form.querySelector('#interesse').value;
      const msg = form.querySelector('#mensagem').value.trim();

      // Opção: redirecionar para WhatsApp com mensagem pré-preenchida
      const texto = [
        'Olá! Gostaria de falar com um Especialista da iGreen Energy.',
        'Nome: ' + nome,
        'Telefone: ' + telefone,
        'Interesse: ' + (interesse || 'Não informado'),
        msg ? 'Mensagem: ' + msg : ''
      ].filter(Boolean).join('\n');

      const urlWhatsApp = 'https://wa.me/5532998590839?text=' + encodeURIComponent(texto);
      window.open(urlWhatsApp, '_blank');

      // Opcional: mostrar feedback e limpar
      form.reset();
    });
  }

  // Assistente iGreen - chat estilo bot (etapas: nome -> telefone -> opções; leads para Planilha)
  (function initChatAssistant() {
    const widget = document.querySelector('[data-chat-widget]');
    if (!widget) return;

    const widgetZone = widget.querySelector('[data-chat-widget-zone]');
    const teaser = widget.querySelector('[data-chat-teaser]');
    const closeTeaserBtn = widget.querySelector('[data-chat-teaser-close]');
    const windowEl = widget.querySelector('[data-chat-window]');
    const closeBtn = widget.querySelector('[data-chat-close]');
    const messagesEl = widget.querySelector('[data-chat-messages]');
    const typingEl = widget.querySelector('[data-chat-typing]');
    const optionsEl = widget.querySelector('[data-chat-options]');
    const inputWrap = widget.querySelector('[data-chat-input-wrap]');
    const inputEl = widget.querySelector('[data-chat-input]');
    const sendBtn = widget.querySelector('[data-chat-send]');

    if (!teaser || !windowEl || !messagesEl || !typingEl || !optionsEl) return;

    const whatsappNumber = '5532998590839';
    let started = false;
    let step = 'name'; // 'name' | 'phone' | 'options' | 'done'
    let leadName = '';
    let leadPhone = '';

    // URL do Web App do Google Apps Script (colar após publicar o script na planilha)
    const LEAD_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwG5T6cKwqvxxWtzMNneq4z_jzfR9gdR0Xk4Zd7f8LEmZYM_MEk0dK0GdusFOYO0siF/exec';
    const TEASER_CLOSED_KEY = 'chatTeaserClosed';
    const TEASER_COOLDOWN_MS = 10 * 60 * 1000; // 10 min
    const TEASER_DELAY_MS = 3000; // 3 segundos após abrir a página

    function showTeaser() {
      widget.classList.add('is-visible');
    }

    function hideTeaser() {
      widget.classList.remove('is-visible');
    }

    function isTeaserCooldown() {
      try {
        const closed = sessionStorage.getItem(TEASER_CLOSED_KEY);
        if (!closed) return false;
        return (Date.now() - parseInt(closed, 10)) < TEASER_COOLDOWN_MS;
      } catch (_) {
        return false;
      }
    }

    // Desktop: mostrar teaser no hover da zona (botão WhatsApp + balão)
    if (widgetZone && window.matchMedia('(hover: hover)').matches) {
      widgetZone.addEventListener('mouseenter', showTeaser);
      widgetZone.addEventListener('mouseleave', hideTeaser);
    }

    // Mostrar teaser após 3 segundos da página aberta (todos os dispositivos); respeita cooldown se fechou antes
    setTimeout(function () {
      if (!isTeaserCooldown()) showTeaser();
    }, TEASER_DELAY_MS);

    if (closeTeaserBtn) {
      closeTeaserBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        hideTeaser();
        try {
          sessionStorage.setItem(TEASER_CLOSED_KEY, String(Date.now()));
        } catch (_) {}
      });
    }

    function scrollToBottom() {
      if (!messagesEl) return;
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function showTyping() {
      typingEl.classList.remove('is-hidden');
      scrollToBottom();
    }

    function hideTyping() {
      typingEl.classList.add('is-hidden');
    }

    function addMessage(text, from) {
      const div = document.createElement('div');
      div.className = 'chat-message ' + (from === 'user' ? 'user' : 'bot');
      div.innerHTML = text;
      messagesEl.insertBefore(div, typingEl);
      scrollToBottom();
    }

    function clearOptions() {
      optionsEl.innerHTML = '';
    }

    function showInputStep(placeholder) {
      if (inputWrap) inputWrap.classList.remove('is-hidden');
      if (optionsEl) optionsEl.classList.add('is-hidden');
      if (inputEl) {
        inputEl.placeholder = placeholder || 'Digite aqui...';
        inputEl.value = '';
        inputEl.type = 'text';
        inputEl.focus();
      }
    }

    function showOptionsStep() {
      if (inputWrap) inputWrap.classList.add('is-hidden');
      if (optionsEl) optionsEl.classList.remove('is-hidden');
    }

    function sendLeadToSheet(nome, telefone, interesse) {
      if (!LEAD_WEB_APP_URL) return;
      const payload = {
        nome: nome,
        telefone: telefone,
        interesse: interesse,
        origem: 'Landing Page - Chat'
      };
      fetch(LEAD_WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
        mode: 'cors'
      }).catch(function () {});
    }

    function openChat() {
      widget.classList.add('is-open');
      windowEl.setAttribute('aria-hidden', 'false');
      document.body.classList.add('chat-open');
      // esconde o teaser quando abre a janela
      widget.classList.remove('is-visible');
      if (!started) {
        started = true;
        startConversation();
      }
    }

    function closeChat() {
      widget.classList.remove('is-open');
      windowEl.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('chat-open');
    }

    function createOption(label, id, iconClass) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-option-btn';
      btn.dataset.optionId = id;
      btn.dataset.optionLabel = label;
      btn.innerHTML = '<span class="chat-option-icon" aria-hidden="true"><i class="' + iconClass + '"></i></span><span class="chat-option-label">' + label + '</span>';
      return btn;
    }

    function handleOption(id, label) {
      if (step === 'options') {
        sendLeadToSheet(leadName, leadPhone, label);
      }
      step = 'done';
      clearOptions();
      addMessage(label, 'user');

      showTyping();

      let reply = '';
      if (id === 'especialista') {
        const link = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent('Olá! Quero falar com um Especialista da iGreen Energy.');
        reply = 'Perfeito! Vou te passar o contato do nosso time.\n\nClique aqui para falar agora no WhatsApp:<br><a href="' + link + '" target="_blank" rel="noopener noreferrer">Abrir conversa com especialista</a>';
      } else if (id === 'economia') {
        reply = 'Legal! A Conexão Green pode gerar economia na sua conta de luz sem precisar investir em placas.\n\nSe quiser, posso te conectar agora com um especialista pelo WhatsApp.';
      } else if (id === 'telecom') {
        reply = 'Show! Na Conexão Telecom você tem internet que acumula, ligações ilimitadas e acesso ao iGreen Club.';
      }

      setTimeout(function () {
        hideTyping();
        addMessage(reply, 'bot');

        const link = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent('Olá! Vim pelo assistente do site e quero mais informações.');
        const finalMessage = 'Para continuar, você pode falar direto com um Especialista no WhatsApp:<br><a href="' + link + '" target="_blank" rel="noopener noreferrer">Falar com Especialista no WhatsApp</a>';
        addMessage(finalMessage, 'bot');
      }, 900);
    }

    function startConversation() {
      showTyping();

      setTimeout(function () {
        hideTyping();
        addMessage('Olá, eu sou o Paulo Farinha.<br>Como posso te ajudar?😊', 'bot');
        addMessage('Qual é o seu nome?', 'bot');
        showInputStep('Seu nome');
        step = 'name';
      }, 800);
    }

    function submitInput() {
      if (!inputEl) return;
      const raw = (inputEl.value || '').trim();
      inputEl.value = '';

      if (step === 'name') {
        if (!raw) return;
        leadName = raw;
        addMessage(leadName, 'user');
        showTyping();
        setTimeout(function () {
          hideTyping();
          addMessage('Prazer, ' + leadName + '! Qual é o seu telefone (com DDD)?', 'bot');
          showInputStep('(00) 00000-0000');
          step = 'phone';
        }, 600);
        return;
      }

      if (step === 'phone') {
        var digits = raw.replace(/\D/g, '');
        if (digits.length < 10) return;
        leadPhone = raw;
        addMessage(leadPhone, 'user');
        showTyping();
        setTimeout(function () {
          hideTyping();
          addMessage('Obrigado! Escolha uma opção:', 'bot');
          clearOptions();
          const opt1 = createOption('Falar com um especialista', 'especialista', 'fa-solid fa-headset');
          const opt2 = createOption('Economia na conta de luz', 'economia', 'fa-solid fa-bolt');
          const opt3 = createOption('Planos Telecom', 'telecom', 'fa-solid fa-wifi');
          [opt1, opt2, opt3].forEach(function (btn) {
            btn.addEventListener('click', function () {
              handleOption(btn.dataset.optionId, btn.dataset.optionLabel || '');
            });
            optionsEl.appendChild(btn);
          });
          showOptionsStep();
          step = 'options';
        }, 600);
      }
    }

    if (sendBtn) sendBtn.addEventListener('click', submitInput);
    if (inputEl) {
      inputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitInput();
        }
      });
    }

    teaser.addEventListener('click', openChat);
    teaser.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openChat();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeChat);
    }
  })();
})();
