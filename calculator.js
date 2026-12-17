(function (globalScope) {
  'use strict';

  const OPERATOR_SYMBOLS = {
    '+': '+',
    '-': '−',
    '*': '×',
    '/': '÷',
  };

  const MAX_INPUT_LENGTH = 15;

  function roundResult(num) {
    if (!Number.isFinite(num)) {
      return null;
    }
    const rounded = parseFloat(num.toPrecision(12));
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  function compute(a, b, operator) {
    switch (operator) {
      case '+':
        return roundResult(a + b);
      case '-':
        return roundResult(a - b);
      case '*':
        return roundResult(a * b);
      case '/':
        if (b === 0) {
          return null;
        }
        return roundResult(a / b);
      default:
        return roundResult(b);
    }
  }

  function formatDisplayValue(rawValue) {
    if (rawValue === 'Error') {
      return 'Error';
    }

    if (rawValue.includes('e') || rawValue.includes('E')) {
      return rawValue;
    }

    const isNegative = rawValue.startsWith('-');
    const unsigned = isNegative ? rawValue.slice(1) : rawValue;
    const [integerPart, decimalPart] = unsigned.split('.');

    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const prefix = isNegative ? '-' : '';

    if (decimalPart !== undefined) {
      return `${prefix}${formattedInteger}.${decimalPart}`;
    }

    return `${prefix}${formattedInteger}`;
  }

  class Calculator {
    constructor() {
      this.clear();
    }

    clear() {
      this.currentValue = '0';
      this.previousValue = null;
      this.operator = null;
      this.shouldResetCurrent = false;
      this.justEvaluated = false;
      this.lastOperator = null;
      this.lastOperand = null;
      this.expression = '';
      this.isError = false;
    }

    setError() {
      this.currentValue = 'Error';
      this.previousValue = null;
      this.operator = null;
      this.shouldResetCurrent = true;
      this.justEvaluated = false;
      this.lastOperator = null;
      this.lastOperand = null;
      this.isError = true;
    }

    inputDigit(digit) {
      if (!/^[0-9]$/.test(String(digit))) {
        return;
      }

      const d = String(digit);

      if (this.isError) {
        this.clear();
      }

      if (this.justEvaluated) {
        this.previousValue = null;
        this.operator = null;
        this.expression = '';
        this.justEvaluated = false;
        this.currentValue = d;
        this.shouldResetCurrent = false;
        return;
      }

      if (this.shouldResetCurrent || this.currentValue.includes('e') || this.currentValue.includes('E')) {
        this.currentValue = d;
        this.shouldResetCurrent = false;
        return;
      }

      if (this.currentValue === '0') {
        this.currentValue = d;
        return;
      }

      if (this.currentValue === '-0') {
        this.currentValue = `-${d}`;
        return;
      }

      const digitCount = this.currentValue.replace(/[^0-9]/g, '').length;
      if (digitCount >= MAX_INPUT_LENGTH) {
        return;
      }

      this.currentValue += d;
    }

    inputDecimal() {
      if (this.isError) {
        this.clear();
      }

      if (this.justEvaluated) {
        this.previousValue = null;
        this.operator = null;
        this.expression = '';
        this.justEvaluated = false;
        this.currentValue = '0.';
        this.shouldResetCurrent = false;
        return;
      }

      if (this.shouldResetCurrent || this.currentValue.includes('e') || this.currentValue.includes('E')) {
        this.currentValue = '0.';
        this.shouldResetCurrent = false;
        return;
      }

      if (!this.currentValue.includes('.')) {
        this.currentValue += '.';
      }
    }

    backspace() {
      if (this.isError) {
        this.clear();
        return;
      }

      if (this.justEvaluated) {
        this.expression = '';
        this.justEvaluated = false;
        return;
      }

      if (this.shouldResetCurrent || this.currentValue.includes('e') || this.currentValue.includes('E')) {
        return;
      }

      if (
        this.currentValue.length === 1 ||
        (this.currentValue.length === 2 && this.currentValue.startsWith('-'))
      ) {
        this.currentValue = '0';
        return;
      }

      this.currentValue = this.currentValue.slice(0, -1);
    }

    toggleSign() {
      if (this.isError) {
        return;
      }

      if (this.currentValue === '0' || this.currentValue === '0.') {
        return;
      }

      if (this.currentValue.startsWith('-')) {
        this.currentValue = this.currentValue.slice(1);
      } else {
        this.currentValue = `-${this.currentValue}`;
      }

      if (this.justEvaluated) {
        this.expression = '';
      }
    }

    percent() {
      if (this.isError) {
        return;
      }

      const numeric = parseFloat(this.currentValue);
      if (Number.isNaN(numeric)) {
        return;
      }

      const result = roundResult(numeric / 100);
      if (result === null) {
        this.setError();
        return;
      }

      this.currentValue = String(result);
      this.shouldResetCurrent = true;

      if (this.justEvaluated) {
        this.expression = '';
        this.justEvaluated = false;
      }
    }

    inputOperator(nextOperator) {
      if (!OPERATOR_SYMBOLS[nextOperator]) {
        return;
      }

      if (this.isError) {
        return;
      }

      const currentNumeric = parseFloat(this.currentValue);

      if (this.operator && !this.shouldResetCurrent && !this.justEvaluated) {
        const result = compute(this.previousValue, currentNumeric, this.operator);
        if (result === null) {
          this.expression = `${formatDisplayValue(String(this.previousValue))} ${OPERATOR_SYMBOLS[this.operator]} ${formatDisplayValue(this.currentValue)}`;
          this.setError();
          return;
        }
        this.previousValue = result;
        this.currentValue = String(result);
      } else {
        this.previousValue = currentNumeric;
      }

      this.operator = nextOperator;
      this.shouldResetCurrent = true;
      this.justEvaluated = false;
      this.expression = `${formatDisplayValue(String(this.previousValue))} ${OPERATOR_SYMBOLS[nextOperator]}`;
    }

    evaluate() {
      if (this.isError) {
        return;
      }

      let left;
      let right;
      let op;

      if (this.operator !== null) {
        left = this.previousValue;
        right = parseFloat(this.currentValue);
        op = this.operator;
      } else if (this.justEvaluated && this.lastOperator !== null && this.lastOperand !== null) {
        left = parseFloat(this.currentValue);
        right = this.lastOperand;
        op = this.lastOperator;
      } else {
        this.expression = `${formatDisplayValue(this.currentValue)} =`;
        this.justEvaluated = true;
        this.shouldResetCurrent = true;
        return;
      }

      const result = compute(left, right, op);
      this.expression = `${formatDisplayValue(String(left))} ${OPERATOR_SYMBOLS[op]} ${formatDisplayValue(String(right))} =`;

      if (result === null) {
        this.setError();
        return;
      }

      this.currentValue = String(result);
      this.previousValue = null;
      this.operator = null;
      this.lastOperator = op;
      this.lastOperand = right;
      this.shouldResetCurrent = true;
      this.justEvaluated = true;
    }

    getState() {
      return {
        displayValue: formatDisplayValue(this.currentValue),
        rawValue: this.currentValue,
        expression: this.expression,
        activeOperator: this.shouldResetCurrent && !this.justEvaluated ? this.operator : null,
        isError: this.isError,
      };
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Calculator, compute, roundResult, formatDisplayValue };
  } else {
    globalScope.Calculator = Calculator;
  }
})(typeof window !== 'undefined' ? window : globalThis);
