document.addEventListener('DOMContentLoaded', () => {
  const navItems = document.querySelectorAll('.nav-item, .manager-nav-item');
  const views = document.querySelectorAll('.view');
  const fabCheckin = document.getElementById('fab-checkin');
  const closeCheckinBtn = document.getElementById('close-checkin');
  const bottomNav = document.querySelector('.bottom-nav');
  const managerNav = document.querySelector('.manager-nav');
  const rolePills = document.querySelectorAll('.role-pill');
  
  let stream = null;
  let activeRole = 'member';
  let lastMemberView = 'profile-view';
  let lastManagerView = 'manager-dashboard-view';

  function switchView(targetId) {
    if (targetId.startsWith('manager-')) {
      lastManagerView = targetId;
      activeRole = 'manager';
    } else {
      lastMemberView = targetId;
      activeRole = 'member';
    }

    views.forEach(view => {
      view.classList.remove('active');
      setTimeout(() => {
        if (!view.classList.contains('active')) {
          view.classList.add('hidden');
        }
      }, 300);
    });

    navItems.forEach(nav => {
      nav.classList.remove('active');
      const icon = nav.querySelector('i');
      if (icon) {
        if (nav.dataset.target === targetId) {
          icon.classList.replace('ph', 'ph-fill');
        } else {
          icon.classList.replace('ph-fill', 'ph');
        }
      }
    });

    const activeNav = document.querySelector(`.nav-item[data-target="${targetId}"]`);
    const activeManagerNav = document.querySelector(`.manager-nav-item[data-target="${targetId}"]`);
    if(activeNav) activeNav.classList.add('active');
    if(activeManagerNav) activeManagerNav.classList.add('active');

    rolePills.forEach(pill => {
      pill.classList.toggle('active', pill.dataset.role === activeRole);
    });

    const targetView = document.getElementById(targetId);
    targetView.classList.remove('hidden');
    setTimeout(() => {
      targetView.classList.add('active');
    }, 10);

    if (targetId === 'checkin-view') {
      bottomNav.style.transform = 'translateY(100%)';
      managerNav.classList.add('hidden');
      startCamera();
    } else if (activeRole === 'manager') {
      bottomNav.style.transform = 'translateY(100%)';
      managerNav.classList.remove('hidden');
      stopCamera();
    } else {
      bottomNav.style.transform = 'translateY(0)';
      managerNav.classList.add('hidden');
      stopCamera();
    }
  }

  navItems.forEach(item => {
    if (item.dataset.target) {
      item.addEventListener('click', (e) => {
        if (e.target.closest('.checkin-wrapper') && !e.target.closest('.nav-fab')) return;
        switchView(item.dataset.target);
      });
    }
  });

  fabCheckin.addEventListener('click', () => {
    switchView('checkin-view');
  });

  closeCheckinBtn.addEventListener('click', () => {
    switchView('profile-view');
  });

  rolePills.forEach(pill => {
    pill.addEventListener('click', () => {
      if (pill.dataset.role === 'manager') {
        switchView(lastManagerView);
      } else {
        switchView(lastMemberView);
      }
    });
  });

  const videoElement = document.getElementById('camera-stream');
  
  async function startCamera() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      videoElement.srcObject = stream;
    } catch (err) {
      console.warn('Camera access denied or unavailable:', err);
      const frame = document.querySelector('.camera-frame');
      if (!frame.querySelector('.error-msg')) {
         const errorMsg = document.createElement('div');
         errorMsg.className = 'error-msg';
         errorMsg.style.color = 'white';
         errorMsg.style.position = 'absolute';
         errorMsg.style.top = '50%';
         errorMsg.style.left = '50%';
         errorMsg.style.transform = 'translate(-50%, -50%)';
         errorMsg.style.textAlign = 'center';
         errorMsg.style.width = '100%';
         errorMsg.innerHTML = 'Camera access<br>required';
         frame.appendChild(errorMsg);
      }
    }
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      stream = null;
    }
  }

  const activeIcon = document.querySelector('.nav-item.active i');
  if(activeIcon) activeIcon.classList.replace('ph', 'ph-fill');
});
