const result = document.getElementById("result");
const history = document.getElementById("history");

let expression = "";
let justCalculated = false;

function updateDisplay() {
  result.textContent = expression || "0";
}

function addValue(value) {
  if (justCalculated) {
    if (!["+", "-", "*", "/"].includes(value)) {
      expression = "";
    }
    justCalculated = false;
  }

  const operators = ["+", "-", "*", "/"];
  const last = expression.slice(-1);

  if (operators.includes(value)) {
    if (!expression && value !== "-") return;

    if (operators.includes(last)) {
      expression = expression.slice(0, -1);
    }
  }

  expression += value;
  updateDisplay();
}

function addDecimal() {
  if (justCalculated) {
    expression = "";
    justCalculated = false;
  }

  const currentNumber = expression.split(/[+\-*/]/).pop();

  if (currentNumber.includes(".")) return;

  if (!currentNumber) expression += "0";

  expression += ".";
  updateDisplay();
}

function clearAll() {
  expression = "";
  history.textContent = "Ready to calculate";
  justCalculated = false;
  updateDisplay();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
}

// Safely parse arithmetic without eval()
function calculateExpression(input) {
  const tokens = input.match(/\d*\.?\d+|[+\-*/]/g);

  if (!tokens || tokens.join("") !== input) {
    throw new Error("Invalid expression");
  }

  let position = 0;

  function parseNumber() {
    if (tokens[position] === "-") {
      position++;
      return -parseNumber();
    }

    if (tokens[position] === "+") {
      position++;
      return parseNumber();
    }

    const value = Number(tokens[position++]);

    if (!Number.isFinite(value)) {
      throw new Error("Invalid number");
    }

    return value;
  }

  function parseTerm() {
    let value = parseNumber();

    while (
      tokens[position] === "*" ||
      tokens[position] === "/"
    ) {
      const operator = tokens[position++];
      const next = parseNumber();

      if (operator === "/" && next === 0) {
        throw new Error("Cannot divide by zero");
      }

      value = operator === "*" ? value * next : value / next;
    }

    return value;
  }

  function parseSum() {
    let value = parseTerm();

    while (
      tokens[position] === "+" ||
      tokens[position] === "-"
    ) {
      const operator = tokens[position++];
      const next = parseTerm();

      value = operator === "+" ? value + next : value - next;
    }

    return value;
  }

  const answer = parseSum();

  if (position !== tokens.length || !Number.isFinite(answer)) {
    throw new Error("Invalid expression");
  }

  return answer;
}

function calculate() {
  if (!expression) return;

  try {
    const answer = calculateExpression(expression);

    history.textContent = expression + " =";

    expression = String(Number(answer.toPrecision(12)));
    justCalculated = true;

    updateDisplay();
  } catch (error) {
    history.textContent = error.message;
    expression = "";
    updateDisplay();
  }
}

function toggleSign() {
  if (!expression || justCalculated) {
    if (justCalculated) justCalculated = false;
    if (!expression) expression = "-";
    else expression = "-" + expression;
    updateDisplay();
    return;
  }

  const match = expression.match(/(\d*\.?\d+)$/);

  if (!match) return;

  const start = match.index;
  const before = expression.slice(0, start);
  const number = match[0];

  if (before.endsWith("-") &&
      (before.length === 1 || /[+*/]$/.test(before.slice(0, -1)))) {
    expression = before.slice(0, -1) + number;
  } else {
    expression = before + "-" + number;
  }

  updateDisplay();
}

function percentage() {
  const match = expression.match(/(\d*\.?\d+)$/);

  if (!match) return;

  const start = match.index;
  const number = Number(match[0]) / 100;

  expression =
    expression.slice(0, start) +
    String(number);

  justCalculated = false;
  updateDisplay();
}

// Button clicks
document.querySelector(".keys").addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;

  if (value !== undefined) addValue(value);

  if (action === "clear") clearAll();
  if (action === "delete") deleteLast();
  if (action === "decimal") addDecimal();
  if (action === "calculate") calculate();
  if (action === "sign") toggleSign();
  if (action === "percent") percentage();
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) addValue(key);
  else if (["+", "-", "*", "/"].includes(key)) addValue(key);
  else if (key === ".") addDecimal();
  else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  }
  else if (key === "Backspace") deleteLast();
  else if (key === "Escape") clearAll();
  else if (key === "%") percentage();
});

updateDisplay();