(() => {
  let panel = null;
  let selectedElement = null;
  let highlightedElement = null;
  let originalStyles = new Map();
  let originalHoverStyles = new Map();
  let hoverStyles = new Map();
  let currentState = 'normal';
  let isDragging = false;
  let dragOffset = { x: 0, y: 0 };

  function createPanel() {
    panel = document.createElement('div');
    panel.id = 'color-click-panel';
    panel.innerHTML = `
      <div class="cc-panel-inner">
        <div class="cc-header">
          <div class="cc-title">Color Click</div>
          <button class="cc-close" id="cc-close">✕</button>
        </div>
        <div class="cc-content">
          <div class="cc-selected">
            <span id="cc-selected-element">Click any element to edit</span>
          </div>
          <div class="cc-state-selector">
            <label>State:</label>
            <div class="cc-state-buttons">
              <button class="cc-state-btn active" data-state="normal">Normal</button>
              <button class="cc-state-btn" data-state="hover">Hover</button>
            </div>
          </div>
          <div class="cc-colors">
            <div class="cc-color-item">
              <label>Background Color</label>
              <div class="cc-color-input-group">
                <input type="color" id="cc-bg-color" class="cc-color-picker">
                <input type="text" id="cc-bg-text" class="cc-color-text" placeholder="#000000">
              </div>
            </div>
            <div class="cc-color-item">
              <label>Text Color</label>
              <div class="cc-color-input-group">
                <input type="color" id="cc-text-color" class="cc-color-picker">
                <input type="text" id="cc-text-text" class="cc-color-text" placeholder="#000000">
              </div>
            </div>
            <div class="cc-color-item">
              <label>Border Color</label>
              <div class="cc-color-input-group">
                <input type="color" id="cc-border-color" class="cc-color-picker">
                <input type="text" id="cc-border-text" class="cc-color-text" placeholder="#000000">
              </div>
            </div>
          </div>
          <div class="cc-actions">
            <button class="cc-reset-btn" id="cc-reset-element">↩ Reset Element</button>
            <button class="cc-reset-btn" id="cc-reset-all">Reset All</button>
          </div>
        </div>
      </div>
    `;

    const style = document.createElement('style');
    style.textContent = `
      #color-click-panel {
        position: fixed;
        top: 20px;
        right: 20px;
        width: 400px;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
        border: 1px solid #000000;
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        user-select: none;
        overflow: hidden;
      }
      
      .cc-panel-inner {
        background: #ffffff;
      }
      
      .cc-content {
        padding: 0;
      }

      #color-click-panel * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      .cc-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px 24px 20px 40px;
        cursor: move;
        background: #ffffff;
        margin: 0;
      }

      .cc-title {
        flex: 1;
        font-weight: 500;
        font-size: 16px;
        color: #1f2937;
        letter-spacing: -0.01em;
      }

      .cc-close {
        width: 32px;
        height: 32px;
        background: transparent;
        border-radius: 6px;
        cursor: pointer;
        font-size: 18px;
        color: #9ca3af;
        transition: all 0.15s;
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
      }

      .cc-close:hover {
        background: rgba(0, 0, 0, 0.05);
        color: #1f2937;
      }

      .cc-selected {
        padding: 16px 40px 16px 56px;
        background: #ffffff;
        font-size: 13px;
        color: #64748b;
        margin: 0;
      }

      #cc-selected-element {
        font-weight: 400;
        color: #1f2937;
        font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
        font-size: 13px;
      }

      .cc-state-selector {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px 40px 20px 56px;
        background: #ffffff;
        margin: 0;
      }

      .cc-state-selector label {
        font-size: 13px;
        color: #64748b;
        font-weight: 400;
        min-width: 50px;
      }

      .cc-state-buttons {
        display: flex;
        gap: 0;
        flex: 1;
        background: #ffffffff;
        padding: 3px;
        border-radius: 6px;
      }

      .cc-state-btn {
        flex: 1;
        padding: 8px 16px;
        background: transparent;
        border-radius: 4px;
        font-size: 13px;
        font-weight: 400;
        cursor: pointer;
        transition: all 0.15s;
        color: #6b7280;
        border: none;
      }

      .cc-state-btn:hover {
        background: rgba(0, 0, 0, 0.03);
      }

      .cc-state-btn.active {
        background: #ffffff;
        color: #1f2937;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      }

      .cc-colors {
        padding: 24px 24px 24px 40px;
        background: #ffffff;
        margin: 0;
      }

      .cc-color-item {
        margin-bottom: 20px;
        margin-left: 20px;
      }
      
      .cc-color-item:last-child {
        margin-bottom: 0;
      }

      .cc-color-item label {
        display: block;
        margin-bottom: 10px;
        font-size: 12px;
        color: #9ca3af;
        font-weight: 400;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }

      .cc-color-input-group {
        display: flex;
        gap: 12px;
        align-items: center;
      }

      .cc-color-picker {
        -webkit-appearance: none;
        -moz-appearance: none;
        appearance: none;
        width: 48px;
        height: 40px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.15s;
        border: none;
        outline: none;
        background: #ffffffff;
      }
      
      .cc-color-picker::-webkit-color-swatch-wrapper {
        padding: 0;
      }
      
      .cc-color-picker::-webkit-color-swatch {
        border: none;
        border-radius: 6px;
      }
      
      .cc-color-picker::-moz-color-swatch {
        border: none;
        border-radius: 6px;
      }
      
      .cc-color-picker:hover {
        transform: scale(1.05);
      }
      
      .cc-color-picker:focus {
        outline: none;
        box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
      }

      .cc-color-text {
        flex: 1;
        padding: 10px 14px;
        border-radius: 6px;
        font-size: 13px;
        font-family: 'SF Mono', 'Monaco', monospace;
        background: #ffffffff;
        transition: all 0.15s;
        border: none;
        outline: none;
        color: #1f2937;
      }

      .cc-color-text:focus {
        outline: none;
        background: #ffffff;
        box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
      }

      .cc-actions {
        display: flex;
        gap: 12px;
        padding: 20px 24px;
        background: #ffffffff;
        margin: 0;
      }

      .cc-reset-btn {
        flex: 1;
        padding: 12px 20px;
        background: #ffffff;
        border-radius: 6px;
        font-size: 13px;
        font-weight: 400;
        cursor: pointer;
        transition: all 0.15s;
        border: none;
        color: #6b7280;
      }

      .cc-reset-btn:hover {
        background: #f3f4f6;
        color: #1f2937;
      }

      .cc-element-highlight {
        outline: 2px solid #3b82f6 !important;
        outline-offset: 2px !important;
      }
    `;

    document.head.appendChild(style);
    document.body.appendChild(panel);

    setupEventListeners();
  }

  function setupEventListeners() {
    const closeBtn = document.getElementById('cc-close');
    const resetElement = document.getElementById('cc-reset-element');
    const resetAll = document.getElementById('cc-reset-all');
    const header = panel.querySelector('.cc-header');

    document.addEventListener('mouseover', highlightElement);
    document.addEventListener('mouseout', removeHighlight);
    document.addEventListener('click', selectElement, true);
    
    closeBtn.addEventListener('click', removePanel);
    resetElement.addEventListener('click', resetCurrentElement);
    resetAll.addEventListener('click', resetAllElements);

    document.querySelectorAll('.cc-state-btn').forEach(btn => {
      btn.addEventListener('click', () => switchState(btn.dataset.state));
    });

    const bgColor = document.getElementById('cc-bg-color');
    const bgText = document.getElementById('cc-bg-text');
    const textColor = document.getElementById('cc-text-color');
    const textText = document.getElementById('cc-text-text');
    const borderColor = document.getElementById('cc-border-color');
    const borderText = document.getElementById('cc-border-text');

    bgColor.addEventListener('input', (e) => updateColor('background', e.target.value));
    bgText.addEventListener('input', (e) => updateColor('background', e.target.value));
    textColor.addEventListener('input', (e) => updateColor('text', e.target.value));
    textText.addEventListener('input', (e) => updateColor('text', e.target.value));
    borderColor.addEventListener('input', (e) => updateColor('border', e.target.value));
    borderText.addEventListener('input', (e) => updateColor('border', e.target.value));

    bgColor.addEventListener('input', (e) => bgText.value = e.target.value);
    bgText.addEventListener('input', (e) => bgColor.value = e.target.value);
    textColor.addEventListener('input', (e) => textText.value = e.target.value);
    textText.addEventListener('input', (e) => textColor.value = e.target.value);
    borderColor.addEventListener('input', (e) => borderText.value = e.target.value);
    borderText.addEventListener('input', (e) => borderColor.value = e.target.value);

    header.addEventListener('mousedown', startDragging);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', stopDragging);
  }

  function startDragging(e) {
    if (e.target.closest('button')) return;
    isDragging = true;
    const rect = panel.getBoundingClientRect();
    dragOffset.x = e.clientX - rect.left;
    dragOffset.y = e.clientY - rect.top;
    panel.style.cursor = 'grabbing';
  }

  function drag(e) {
    if (!isDragging) return;
    e.preventDefault();
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    panel.style.left = `${Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, newX))}px`;
    panel.style.top = `${Math.max(0, Math.min(window.innerHeight - panel.offsetHeight, newY))}px`;
    panel.style.right = 'auto';
  }

  function stopDragging() {
    isDragging = false;
    if (panel) panel.style.cursor = '';
  }


  function highlightElement(e) {
    if (e.target.closest('#color-click-panel')) return;
    
    removeHighlight();
    highlightedElement = e.target;
    highlightedElement.classList.add('cc-element-highlight');
  }

  function removeHighlight() {
    if (highlightedElement) {
      highlightedElement.classList.remove('cc-element-highlight');
      highlightedElement = null;
    }
  }

  function selectElement(e) {
    if (e.target.closest('#color-click-panel')) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    selectedElement = e.target;
    updateSelectedDisplay();
    
    if (!originalStyles.has(selectedElement)) {
      const clone = selectedElement.cloneNode(true);
      clone.style.visibility = 'hidden';
      clone.style.position = 'absolute';
      selectedElement.parentNode.insertBefore(clone, selectedElement.nextSibling);
      
      const cloneStyles = getComputedStyle(clone);
      originalStyles.set(selectedElement, {
        backgroundColor: cloneStyles.backgroundColor,
        color: cloneStyles.color,
        borderColor: cloneStyles.borderColor
      });
      
      clone.remove();
      
      const hoverComputed = getComputedStyle(selectedElement);
      originalHoverStyles.set(selectedElement, {
        backgroundColor: hoverComputed.backgroundColor,
        color: hoverComputed.color,
        borderColor: hoverComputed.borderColor
      });
    }
    
    loadElementColors();
  }

  function updateSelectedDisplay() {
    const display = document.getElementById('cc-selected-element');
    if (selectedElement) {
      const tagName = selectedElement.tagName.toLowerCase();
      const className = selectedElement.className ? `.${selectedElement.className.split(' ')[0]}` : '';
      const id = selectedElement.id ? `#${selectedElement.id}` : '';
      display.textContent = `<${tagName}${id || className}>`;
    } else {
      display.textContent = 'No element selected';
    }
  }

  function loadElementColors() {
    if (!selectedElement) return;
    
    let bgColor, txtColor, brdColor;
    
    if (currentState === 'normal') {
			const clone = selectedElement.cloneNode(true);
			
			clone.style.visibility = 'hidden';
			clone.style.position = 'absolute';
			selectedElement.parentNode.insertBefore(clone, selectedElement.nextSibling);

			const computed = getComputedStyle(clone);
			bgColor = rgbToHex(computed.backgroundColor, clone, 'backgroundColor');
			txtColor = rgbToHex(computed.color, clone, 'color');
			brdColor = rgbToHex(computed.borderColor, clone, 'borderColor');

			clone.remove();
		} else {
			const custom = hoverStyles.get(selectedElement) || {};
			const original = originalHoverStyles.get(selectedElement) || {};

			const getColor = (prop, cssProp, fallback) =>
				rgbToHex(custom[prop] || original[prop] || fallback, selectedElement, cssProp);

			bgColor = getColor('backgroundColor', 'backgroundColor', '#ffffff');
			txtColor = getColor('color', 'color', '#000000');
			brdColor = getColor('borderColor', 'borderColor', '#000000');
		}
    
    document.getElementById('cc-bg-color').value = bgColor;
    document.getElementById('cc-bg-text').value = bgColor;
    document.getElementById('cc-text-color').value = txtColor;
    document.getElementById('cc-text-text').value = txtColor;
    document.getElementById('cc-border-color').value = brdColor;
    document.getElementById('cc-border-text').value = brdColor;
  }

  function getVisibleBackgroundColor(element) {
    let el = element;
    while (el && el !== document.body) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        return bg;
      }
      el = el.parentElement;
    }
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    return (bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' && bodyBg !== 'transparent') ? bodyBg : '#ffffff';
  }

  function rgbToHex(rgb, element = null, property = null) {
    if (rgb.startsWith('#')) return rgb;
    
    if ((rgb === 'rgba(0, 0, 0, 0)' || rgb === 'transparent') && element && property === 'backgroundColor') {
      rgb = getVisibleBackgroundColor(element);
    }
    
    const result = rgb.match(/\d+/g);
    if (!result || result.length < 3) return '#000000';
    
    const r = parseInt(result[0]).toString(16).padStart(2, '0');
    const g = parseInt(result[1]).toString(16).padStart(2, '0');
    const b = parseInt(result[2]).toString(16).padStart(2, '0');
    
    return `#${r}${g}${b}`;
  }

  function updateColor(property, value) {
    if (!selectedElement || !value) return;
    
    if (currentState === 'normal') {
      switch(property) {
        case 'background':
          selectedElement.style.setProperty('background-color', value);
          break;
        case 'text':
          selectedElement.style.setProperty('color', value);
          break;
        case 'border':
          selectedElement.style.setProperty('border-color', value);
          break;
      }
    } else {
      if (!hoverStyles.has(selectedElement)) {
        hoverStyles.set(selectedElement, {});
      }
      
      const styles = hoverStyles.get(selectedElement);
      switch(property) {
        case 'background':
          styles.backgroundColor = value;
          break;
        case 'text':
          styles.color = value;
          break;
        case 'border':
          styles.borderColor = value;
          break;
      }
      
      applyHoverStyles(selectedElement,styles);
    }
  }

  function applyHoverStyles(selectedElement,styles) {
    const uniqueClass = `cc-hover-${Math.random().toString(36).substr(2, 9)}`;
    
    selectedElement.classList.add(uniqueClass);
    
    let styleElement = document.getElementById('cc-hover-styles');
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'cc-hover-styles';
      document.head.appendChild(styleElement);
    }
    
    const existingRules = styleElement.textContent;
    
    const tagName = selectedElement.tagName.toLowerCase();
    const allClasses = Array.from(selectedElement.classList).map(c => `.${c}`).join('');
    const newRule = `${tagName}${allClasses}:hover { 
      ${styles.backgroundColor ? `background-color: ${styles.backgroundColor} !important;` : ''}
      ${styles.color ? `color: ${styles.color} !important;` : ''}
      ${styles.borderColor ? `border-color: ${styles.borderColor} !important;` : ''}
    }`;
    
    styleElement.textContent = existingRules + newRule;
  }

  function switchState(state) {
    currentState = state;
    document.querySelectorAll('.cc-state-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.state === state);
    });
    loadElementColors();
  }

  function resetCurrentElement() {
    if (!selectedElement) return;
    
    const original = originalStyles.get(selectedElement);
    if (original) {
      selectedElement.style.backgroundColor = original.backgroundColor;
      selectedElement.style.color = original.color;
      selectedElement.style.borderColor = original.borderColor;
    }
    
    hoverStyles.delete(selectedElement);
    
    const hoverStyleElement = document.getElementById('cc-hover-styles');
    if (hoverStyleElement) {
      hoverStyleElement.remove();
    }
    
    if (hoverStyles.size > 0) {
      applyHoverStyles();
    }
    
    loadElementColors();
  }

  function resetAllElements() {
    originalStyles.forEach((styles, element) => {
      element.style.backgroundColor = styles.backgroundColor;
      element.style.color = styles.color;
      element.style.borderColor = styles.borderColor;
    });
    
    originalStyles.clear();
    hoverStyles.clear();
    
    const hoverStyleElement = document.getElementById('cc-hover-styles');
    if (hoverStyleElement) {
      hoverStyleElement.remove();
    }
    
    if (selectedElement) {
      loadElementColors();
    }
  }

  function removePanel() {
    document.removeEventListener('mouseover', highlightElement);
    document.removeEventListener('mouseout', removeHighlight);
    document.removeEventListener('click', selectElement, true);
    
    if (panel) {
      panel.remove();
      panel = null;
    }
  }

  if (document.getElementById('color-click-panel')) {
    removePanel();
  } else {
    createPanel();
  }
})();