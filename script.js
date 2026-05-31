class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clearAll();
    }

    clearAll() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
        this.updateDisplay();
    }

    clearEntry() {
        this.currentOperand = '0';
        this.updateDisplay();
    }

    delete() {
        if (this.currentOperand === 'Error' || this.currentOperand === 'Cannot divide by zero') {
            this.clearAll();
            return;
        }
        if (this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
        this.updateDisplay();
    }

    appendNumber(number) {
        if (this.currentOperand === 'Error' || this.currentOperand === 'Cannot divide by zero') {
            this.clearAll();
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.shouldResetScreen) {
            this.currentOperand = number.toString();
            this.shouldResetScreen = false;
        } else {
            if (this.currentOperand === '0' && number !== '.') {
                this.currentOperand = number.toString();
            } else {
                this.currentOperand = this.currentOperand.toString() + number.toString();
            }
        }
        this.updateDisplay();
    }

    chooseOperation(operation) {
        if (this.currentOperand === 'Error' || this.currentOperand === 'Cannot divide by zero') return;
        
        // If the user presses an operator after already pressing one (without typing a new number),
        // we just swap the operator instead of computing.
        if (this.shouldResetScreen && this.previousOperand !== '') {
            this.operation = operation;
            this.updateDisplay();
            return;
        }

        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.currentOperand = "Cannot divide by zero";
                    this.operation = undefined;
                    this.previousOperand = '';
                    this.updateDisplay();
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        // Handle JS floating point issues
        computation = parseFloat(computation.toPrecision(12));
        
        const expression = `${this.getDisplayNumber(this.previousOperand)} ${this.operation} ${this.getDisplayNumber(this.currentOperand)} =`;
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
        this.updateDisplay();
        
        return { expression, result: this.currentOperand };
    }

    toggleSign() {
        if (this.currentOperand === '0' || this.currentOperand === 'Error') return;
        this.currentOperand = (parseFloat(this.currentOperand) * -1).toString();
        this.updateDisplay();
    }

    percentage() {
        if (this.currentOperand === '0' || this.currentOperand === 'Error') return;
        this.currentOperand = (parseFloat(this.currentOperand) / 100).toString();
        this.updateDisplay();
    }

    getDisplayNumber(number) {
        if (number === 'Error' || number === 'Cannot divide by zero') return number;
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        this.currentOperandElement.innerText = this.getDisplayNumber(this.currentOperand);
        
        // Adjust font size for large numbers
        if (this.currentOperandElement.innerText.length > 10) {
            this.currentOperandElement.style.fontSize = '1.8rem';
        } else if (this.currentOperandElement.innerText.length > 15) {
            this.currentOperandElement.style.fontSize = '1.4rem';
        } else {
            this.currentOperandElement.style.fontSize = '2.5rem';
        }

        if (this.operation != null) {
            this.previousOperandElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandElement.innerText = '';
        }
    }

    loadHistoryItem(result) {
        this.currentOperand = result.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
        this.updateDisplay();
    }
}

// History Management
class HistoryManager {
    constructor() {
        this.history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];
        this.historyListElement = document.getElementById('history-list');
        this.renderHistory();
    }

    addHistory(expression, result) {
        if (result === 'Error' || result === 'Cannot divide by zero') return;
        
        this.history.unshift({ expression, result });
        if (this.history.length > 20) {
            this.history.pop();
        }
        this.saveHistory();
        this.renderHistory();
    }

    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.renderHistory();
    }

    saveHistory() {
        localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
    }

    renderHistory() {
        this.historyListElement.innerHTML = '';
        
        if (this.history.length === 0) {
            this.historyListElement.innerHTML = '<div class="empty-history">No history yet</div>';
            return;
        }

        this.history.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.classList.add('history-item');
            
            const exprDiv = document.createElement('div');
            exprDiv.classList.add('history-item-expr');
            exprDiv.innerText = item.expression;
            
            const resDiv = document.createElement('div');
            resDiv.classList.add('history-item-res');
            resDiv.innerText = item.result;
            
            historyItem.appendChild(exprDiv);
            historyItem.appendChild(resDiv);
            
            historyItem.addEventListener('click', () => {
                calculator.loadHistoryItem(item.result);
                document.getElementById('history-panel').classList.remove('open');
            });
            
            this.historyListElement.appendChild(historyItem);
        });
    }
}

// Initialization
const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const calculator = new Calculator(previousOperandElement, currentOperandElement);
const historyManager = new HistoryManager();

// DOM Events
document.querySelectorAll('.btn-number').forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.dataset.number);
    });
});

document.querySelectorAll('.btn-operator').forEach(button => {
    button.addEventListener('click', () => {
        if (button.dataset.action === 'calculate') {
            const result = calculator.compute();
            if (result) historyManager.addHistory(result.expression, result.result);
        } else {
            const actionToOp = {
                'add': '+',
                'subtract': '-',
                'multiply': '×',
                'divide': '÷'
            };
            calculator.chooseOperation(actionToOp[button.dataset.action]);
        }
    });
});

document.querySelectorAll('.btn-utility').forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action;
        if (action === 'clear-all') calculator.clearAll();
        if (action === 'clear-entry') calculator.clearEntry();
        if (action === 'toggle-sign') calculator.toggleSign();
        if (action === 'percentage') calculator.percentage();
    });
});

// Keyboard Support
document.addEventListener('keydown', e => {
    if (e.key >= '0' && e.key <= '9' || e.key === '.') {
        calculator.appendNumber(e.key);
    }
    if (e.key === '+' || e.key === '-') {
        calculator.chooseOperation(e.key);
    }
    if (e.key === '*') {
        calculator.chooseOperation('×');
    }
    if (e.key === '/') {
        e.preventDefault(); // Prevent quick search in Firefox
        calculator.chooseOperation('÷');
    }
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        const result = calculator.compute();
        if (result) historyManager.addHistory(result.expression, result.result);
    }
    if (e.key === 'Backspace') {
        calculator.delete();
    }
    if (e.key === 'Escape') {
        calculator.clearAll();
    }
});

// Theme Toggle
const themeToggleBtn = document.getElementById('theme-toggle');
themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    
    const icon = themeToggleBtn.querySelector('i');
    if (newTheme === 'light') {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    } else {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    }
});

// Default to Dark Theme
document.documentElement.setAttribute('data-theme', 'dark');

// History Panel Toggle
const historyToggleBtn = document.getElementById('history-toggle');
const closeHistoryBtn = document.getElementById('close-history');
const historyPanel = document.getElementById('history-panel');

historyToggleBtn.addEventListener('click', () => {
    historyPanel.classList.add('open');
});

closeHistoryBtn.addEventListener('click', () => {
    historyPanel.classList.remove('open');
});

document.getElementById('clear-history').addEventListener('click', () => {
    historyManager.clearHistory();
});
