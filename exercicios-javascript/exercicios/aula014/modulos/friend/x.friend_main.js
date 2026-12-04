(function() {
  const PLUGIN_ID = "x.friend";
  const DEFAULT_IMAGE = 'https://raw.githubusercontent.com/GTX-html/Images-repository/refs/heads/main/nekochaostp.gif';
  let char;
  
  function initPlugin() {
    const appSettings = acode.require("settings");
    if (!appSettings.value[PLUGIN_ID]) {
      appSettings.value[PLUGIN_ID] = {
        imageUrl: DEFAULT_IMAGE,
        size: 80,
        speed: 4,
        rotation: false,
        drag: true,
        bounce: true,
        freeze: false,
      };
      appSettings.update(false);
    }
    char = createFloatingCharacter(appSettings.value[PLUGIN_ID]);
  }
  
  function destroyPlugin() {
    const appSettings = acode.require("settings");
    char?.element?.remove();
    char?.style?.remove();
    char = null;
    
    delete appSettings.value[PLUGIN_ID];
    appSettings.update(false);
  }
  
  // LOAD PLUGIN
  if (window.acode) {
    acode.setPluginInit(PLUGIN_ID, initPlugin.bind(initPlugin));
    acode.setPluginUnmount(PLUGIN_ID, destroyPlugin.bind(destroyPlugin));
  }
  
  function createFloatingCharacter(options) {
    return new(class {
      constructor(options) {
        this.options = Object.assign({
          imageUrl: DEFAULT_IMAGE,
          size: 80,
          speed: 2,
          rotation: false,
          drag: true,
          bounce: true,
          freeze: false,
          zIndex: 9999
        }, options);
        
        this.x = Math.random() * (window.innerWidth - this.options.size);
        this.y = Math.random() * (window.innerHeight - this.options.size);
        this.vx = (Math.random() - 0.5) * this.options.speed;
        this.vy = (Math.random() - 0.5) * this.options.speed;
        this.rotation = 0;
        this.isDragging = false;
        this.dragOffsetX = 0;
        this.dragOffsetY = 0;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.clickThreshold = 50;
        this.XPosMax = window.innerWidth - this.options.size;
        this.YPosMax = window.innerHeight - this.options.size;
        
        this.createCharacter();
        this.startMovement();
      }
      
      createCharacter() {
        this.element = document.createElement('div');
        this.element.className = 'character-container';
        this.element.style.width = `${this.options.size}px`;
        this.element.style.height = `${this.options.size}px`;
        this.element.style.zIndex = this.options.zIndex;
        
        const character = document.createElement('div');
        character.className = 'character';
        character.style.backgroundImage = `url('${this.options.imageUrl}')`;
        character.style.width = '100%';
        character.style.height = '100%';
        
        this.style = document.createElement('style');
        this.style.id = `${PLUGIN_ID}-style`;
        this.style.innerHTML = `
          .character-container {
            position: fixed;
            z-index: 9999;
            cursor: pointer;
            transition: transform 0.2s;
          }
          .character {
            width: 80px;
            height: 80px;
            background-size: contain;
            background-repeat: no-repeat;
            background-position: center;
            transition: transform 0.3s;
          }
        `
        
        this.element.appendChild(character);
        document.head.appendChild(this.style);
        document.body.appendChild(this.element);
        
        this.updatePosition();
        
        if (this.options.drag) {
          this.element.addEventListener('mousedown', (e) => {
            this.dragStartX = e.clientX;
            this.dragStartY = e.clientY;
            this.startDrag(e);
          });
          this.element.addEventListener('touchstart', (e) => {
            this.dragStartX = e.touches[0].clientX;
            this.dragStartY = e.touches[0].clientY;
            this.startDrag(e);
          }, { passive: false });
        }
      }
      
      handleClickIfNoDrag(x, y) {
        const dx = Math.abs(x - this.dragStartX);
        const dy = Math.abs(y - this.dragStartY);
        if (dx < this.clickThreshold && dy < this.clickThreshold) {
          this.options.freeze = !this.options.freeze;
        }
      }
      
      startDrag(e) {
        e.preventDefault();
        this.isDragging = true;
        const rect = this.element.getBoundingClientRect();
        
        if (e.type === 'mousedown') {
          this.dragOffsetX = e.clientX - rect.left;
          this.dragOffsetY = e.clientY - rect.top;
          document.addEventListener('mousemove', this.drag.bind(this));
          document.addEventListener('mouseup', this.endDrag.bind(this));
        } else if (e.type === 'touchstart') {
          this.dragOffsetX = e.touches[0].clientX - rect.left;
          this.dragOffsetY = e.touches[0].clientY - rect.top;
          document.addEventListener('touchmove', this.drag.bind(this), { passive: false });
          document.addEventListener('touchend', this.endDrag.bind(this));
        }
      }
      
      drag(e) {
        if (!this.isDragging) return;
        e.preventDefault();
        
        let clientX, clientY;
        if (e.type === 'mousemove') {
          clientX = e.clientX;
          clientY = e.clientY;
        } else if (e.type === 'touchmove' && e.touches.length > 0) {
          clientX = e.touches[0].clientX;
          clientY = e.touches[0].clientY;
        } else {
          return;
        }
        
        // Calculate new position
        this.x = clientX - this.dragOffsetX;
        this.y = clientY - this.dragOffsetY;
        
        // Prevent dragging outside the screen
        this.x = Math.max(0, Math.min(this.x, window.innerWidth - this.options.size));
        this.y = Math.max(0, Math.min(this.y, window.innerHeight - this.options.size));
        
        
        this.updatePosition();
        
      }
      
      endDrag() {
        this.isDragging = false;
        document.removeEventListener('mousemove', this.drag);
        document.removeEventListener('mouseup', this.endDrag);
        document.removeEventListener('touchmove', this.drag);
        document.removeEventListener('touchend', this.endDrag);
        
        this.handleClickIfNoDrag(this.x, this.y);
        
        this.vx = (Math.random() - 0.5) * this.options.speed;
        this.vy = (Math.random() - 0.5) * this.options.speed;
      }
      
      updatePosition() {
        this.element.style.left = `${this.x}px`;
        this.element.style.top = `${this.y}px`;
        
        if (this.options.rotation) {
          this.rotation = Math.atan2(this.vy, this.vx) * (180 / Math.PI);
          this.element.style.transform = `rotate(${this.rotation}deg)`;
        }
      }
      
      startMovement() {
        if (this.interval) {
          clearInterval(this.interval);
        }
        
        this.interval = setInterval(() => {
          if (this.isDragging || this.options.freeze) return;
          
          this.x += this.vx;
          this.y += this.vy;
          this.x = Math.max(0, Math.min(this.x, window.innerWidth - this.options.size));
          this.y = Math.max(0, Math.min(this.y, window.innerHeight - this.options.size));
          
          if (this.options.bounce) {
            if (this.x <= 0 || this.x >= window.innerWidth - this.options.size) {
              this.vx = -this.vx;
              this.x = Math.max(0, Math.min(this.x, window.innerWidth - this.options.size));
            }
            
            if (this.y <= 0 || this.y >= window.innerHeight - this.options.size) {
              this.vy = -this.vy;
              this.y = Math.max(0, Math.min(this.y, window.innerHeight - this.options.size));
            }
          }
          
          this.updatePosition();
        }, 16);
      }
    })(options);
  }
})();