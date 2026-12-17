(function () {
  'use strict';

  const calculator = new window.Calculator();

  const resultEl = document.getElementById('result');
  const expressionEl = document.getElementById('expression');
  const keypadEl = document.querySelector('.keypad');
  const operatorButtons = Array.from(document.querySelectorAll('[data-operator]'));

  const ACTION_HANDLERS = {
    clear: () => calculator.clear(),
    backspace: () => calculator.backspace(),
    percent: () => calculator.percent(),
    'toggle-sign': () => calculator.toggleSign(),
    decimal: () => calculator.inputDecimal(),
    evaluate: () => calculator.evaluate(),
  };

  function render() {
    const state = calculator.getState();

    resultEl.textContent = state.displayValue;
    expressionEl.textContent = state.expression;

    resultEl.classList.toggle('display__value--compact', state.displayValue.length > 10);
    resultEl.classList.toggle('display__value--error', state.isError);

    for (const button of operatorButtons) {
      const isActive = button.dataset.operator === state.activeOperator;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }
  }

  function flashButton(selector) {
    const button = keypadEl.querySelector(selector);
    if (!button) {
      return;
    }
    button.classList.add('is-pressed');
    window.setTimeout(() => {
      button.classList.remove('is-pressed');
    }, 100);
  }

  keypadEl.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }

    if (button.dataset.digit !== undefined) {
      calculator.inputDigit(button.dataset.digit);
      render();
      return;
    }

    if (button.dataset.operator !== undefined) {
      calculator.inputOperator(button.dataset.operator);
      render();
      return;
    }

    const action = button.dataset.action;
    if (action && ACTION_HANDLERS[action]) {
      ACTION_HANDLERS[action]();
      render();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const { key } = event;

    if (/^[0-9]$/.test(key)) {
      calculator.inputDigit(key);
      flashButton(`[data-digit="${key}"]`);
      render();
      return;
    }

    if (key === '.' || key === ',') {
      calculator.inputDecimal();
      flashButton('[data-action="decimal"]');
      render();
      return;
    }

    if (key === '+' || key === '-' || key === '*' || key === '/') {
      event.preventDefault();
      calculator.inputOperator(key);
      flashButton(`[data-operator="${key}"]`);
      render();
      return;
    }

    if (key === '%') {
      calculator.percent();
      flashButton('[data-action="percent"]');
      render();
      return;
    }

    if (key === 'Enter' || key === '=') {
      event.preventDefault();
      calculator.evaluate();
      flashButton('[data-action="evaluate"]');
      render();
      return;
    }

    if (key === 'Backspace') {
      event.preventDefault();
      calculator.backspace();
      flashButton('[data-action="backspace"]');
      render();
      return;
    }

    if (key === 'Escape' || key === 'Delete' || key.toLowerCase() === 'c') {
      calculator.clear();
      flashButton('[data-action="clear"]');
      render();
    }
  });

  render();
})();
