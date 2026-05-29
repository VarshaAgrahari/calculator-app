import { useState, useCallback } from "react";

const buttons = [
  // Row 1
  { label: "AC", type: "function", action: "clear" },
  { label: "+/-", type: "function", action: "negate" },
  { label: "%", type: "function", action: "percent" },
  { label: "÷", type: "operator", action: "/" },

  // Row 2
  { label: "7", type: "digit" },
  { label: "8", type: "digit" },
  { label: "9", type: "digit" },
  { label: "×", type: "operator", action: "*" },

  // Row 3
  { label: "4", type: "digit" },
  { label: "5", type: "digit" },
  { label: "6", type: "digit" },
  { label: "−", type: "operator", action: "-" },

  // Row 4
  { label: "1", type: "digit" },
  { label: "2", type: "digit" },
  { label: "3", type: "digit" },
  { label: "+", type: "operator", action: "+" },

  // Row 5
  { label: "00", type: "digit" },
  { label: "0", type: "digit" },
  { label: ".", type: "dot" },
  { label: "=", type: "equals" },
];

// Extra scientific row
const sciButtons = [
  { label: "sin", type: "sci", action: "sin" },
  { label: "cos", type: "sci", action: "cos" },
  { label: "tan", type: "sci", action: "tan" },
  { label: "√", type: "sci", action: "sqrt" },
  { label: "x²", type: "sci", action: "sq" },
  { label: "1/x", type: "sci", action: "inv" },
  { label: "log", type: "sci", action: "log" },
  { label: "ln", type: "sci", action: "ln" },
  { label: "(", type: "sci", action: "(" },
  { label: ")", type: "sci", action: ")" },
  { label: "π", type: "sci", action: "pi" },
  { label: "e", type: "sci", action: "e" },
  { label: "xʸ", type: "sci", action: "pow" },
  { label: "!", type: "sci", action: "fact" },
  { label: "⌫", type: "sci", action: "back" },
  { label: "EXP", type: "sci", action: "exp" },
];

function factorial(n) {
  if (n < 0) return NaN;
  if (n === 0 || n === 1) return 1;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [prev, setPrev] = useState(null);
  const [op, setOp] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [expression, setExpression] = useState("");
  const [parenCount, setParenCount] = useState(0);
  const [flash, setFlash] = useState(false);

  const triggerFlash = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 120);
  };

  const compute = useCallback((a, b, operator) => {
    switch (operator) {
      case "+": return a + b;
      case "-": return a - b;
      case "*": return a * b;
      case "/": return b === 0 ? "Error" : a / b;
      case "pow": return Math.pow(a, b);
      default: return b;
    }
  }, []);

  const fmt = (val) => {
    if (val === "Error") return "Error";
    const n = parseFloat(val);
    if (isNaN(n)) return "Error";
    if (Math.abs(n) > 1e12 || (Math.abs(n) < 1e-7 && n !== 0)) {
      return n.toExponential(5);
    }
    const s = parseFloat(n.toPrecision(10)).toString();
    return s.length > 12 ? parseFloat(n.toPrecision(8)).toString() : s;
  };

  const handleDigit = (d) => {
    triggerFlash();
    if (waitingForOperand) {
      setDisplay(String(d));
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" && d !== "." ? String(d) : display + d);
    }
  };

  const handleOperator = (nextOp) => {
    triggerFlash();
    const current = parseFloat(display);
    if (prev !== null && !waitingForOperand && op !== "pow") {
      const result = compute(prev, current, op);
      setDisplay(fmt(result));
      setPrev(typeof result === "number" ? result : null);
      setExpression(fmt(result) + " " + nextOp);
    } else {
      setPrev(current);
      setExpression(display + " " + nextOp);
    }
    setOp(nextOp);
    setWaitingForOperand(true);
  };

  const handleEquals = () => {
    triggerFlash();
    const current = parseFloat(display);
    if (prev !== null && op) {
      const result = compute(prev, current, op);
      setExpression(expression + " " + display + " =");
      setDisplay(fmt(result));
      setPrev(null);
      setOp(null);
      setWaitingForOperand(true);
    }
  };

  const handleClear = () => {
    setDisplay("0");
    setPrev(null);
    setOp(null);
    setWaitingForOperand(false);
    setExpression("");
    setParenCount(0);
  };

  const handleFunction = (action) => {
    triggerFlash();
    const current = parseFloat(display);
    switch (action) {
      case "clear": handleClear(); break;
      case "negate":
        setDisplay(fmt(-current));
        break;
      case "percent":
        setDisplay(fmt(current / 100));
        break;
      case "sin":
        setDisplay(fmt(Math.sin((current * Math.PI) / 180)));
        setWaitingForOperand(true);
        break;
      case "cos":
        setDisplay(fmt(Math.cos((current * Math.PI) / 180)));
        setWaitingForOperand(true);
        break;
      case "tan":
        setDisplay(fmt(Math.tan((current * Math.PI) / 180)));
        setWaitingForOperand(true);
        break;
      case "sqrt":
        setDisplay(fmt(Math.sqrt(current)));
        setWaitingForOperand(true);
        break;
      case "sq":
        setDisplay(fmt(current * current));
        setWaitingForOperand(true);
        break;
      case "inv":
        setDisplay(current === 0 ? "Error" : fmt(1 / current));
        setWaitingForOperand(true);
        break;
      case "log":
        setDisplay(current <= 0 ? "Error" : fmt(Math.log10(current)));
        setWaitingForOperand(true);
        break;
      case "ln":
        setDisplay(current <= 0 ? "Error" : fmt(Math.log(current)));
        setWaitingForOperand(true);
        break;
      case "pi":
        setDisplay(fmt(Math.PI));
        setWaitingForOperand(false);
        break;
      case "e":
        setDisplay(fmt(Math.E));
        setWaitingForOperand(false);
        break;
      case "pow":
        handleOperator("pow");
        return;
      case "fact":
        setDisplay(fmt(factorial(Math.round(current))));
        setWaitingForOperand(true);
        break;
      case "back":
        if (display.length > 1) setDisplay(display.slice(0, -1));
        else setDisplay("0");
        break;
      case "exp":
        if (!waitingForOperand) {
          setDisplay(display + "e+");
          setWaitingForOperand(false);
        }
        break;
      case "(":
        setParenCount(p => p + 1);
        if (waitingForOperand) setDisplay("(");
        else setDisplay(display + "(");
        break;
      case ")":
        if (parenCount > 0) {
          setParenCount(p => p - 1);
          setDisplay(display + ")");
        }
        break;
      default: break;
    }
  };

  const handleDot = () => {
    triggerFlash();
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  };

  const handleButton = (btn) => {
    if (btn.type === "digit") handleDigit(btn.label);
    else if (btn.type === "operator") handleOperator(btn.action);
    else if (btn.type === "equals") handleEquals();
    else if (btn.type === "function") handleFunction(btn.action);
    else if (btn.type === "dot") handleDot();
    else if (btn.type === "sci") handleFunction(btn.action);
  };

  const displayLen = display.length;
  const fontSize =
    displayLen > 14 ? "1.4rem" :
    displayLen > 10 ? "1.9rem" :
    displayLen > 7  ? "2.4rem" : "3rem";

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at 30% 20%, #1a1a2e 0%, #0d0d0d 60%, #111 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'SF Pro Display', 'Segoe UI', sans-serif",
      padding: "20px",
    }}>
      <div style={{
        width: "360px",
        background: "linear-gradient(160deg, #1c1c1e 0%, #141414 100%)",
        borderRadius: "28px",
        boxShadow: "0 40px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.08)",
        overflow: "hidden",
        userSelect: "none",
      }}>

        {/* Scientific row */}
        <div style={{
          background: "rgba(0,0,0,0.35)",
          padding: "10px 12px 6px",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(8, 1fr)",
            gap: "5px",
          }}>
            {sciButtons.map((btn) => (
              <button
                key={btn.label}
                onClick={() => handleButton(btn)}
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "8px",
                  color: btn.action === "back" ? "#ff6b6b" : "#a0c4ff",
                  fontSize: "0.65rem",
                  fontWeight: "600",
                  padding: "6px 2px",
                  cursor: "pointer",
                  transition: "all 0.12s ease",
                  letterSpacing: "0.02em",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = "rgba(160,196,255,0.15)";
                  e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
                onMouseDown={e => e.currentTarget.style.transform = "scale(0.93)"}
                onMouseUp={e => e.currentTarget.style.transform = "translateY(-1px)"}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Display */}
        <div style={{
          padding: "20px 24px 14px",
          textAlign: "right",
          background: flash ? "rgba(255,165,0,0.04)" : "transparent",
          transition: "background 0.12s",
        }}>
          <div style={{
            fontSize: "0.7rem",
            color: "rgba(255,255,255,0.28)",
            minHeight: "18px",
            marginBottom: "4px",
            letterSpacing: "0.04em",
            fontVariantNumeric: "tabular-nums",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}>
            {expression || "\u00A0"}
          </div>
          <div style={{
            fontSize,
            fontWeight: "300",
            color: display === "Error" ? "#ff6b6b" : "#ffffff",
            letterSpacing: "-0.02em",
            lineHeight: 1,
            minHeight: "3rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            fontVariantNumeric: "tabular-nums",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            transition: "font-size 0.1s ease",
          }}>
            {display}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "0 16px" }} />

        {/* Main buttons */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "10px",
          padding: "14px",
        }}>
          {buttons.map((btn, i) => {
            const isOperator = btn.type === "operator";
            const isEquals = btn.type === "equals";
            const isFunction = btn.type === "function";

            let bg, color, hoverBg, activeBg;

            if (isOperator) {
              bg = "linear-gradient(145deg, #ff9f0a, #ff6f00)";
              color = "#fff";
              hoverBg = "linear-gradient(145deg, #ffb732, #ff8800)";
              activeBg = "linear-gradient(145deg, #e08800, #cc5500)";
            } else if (isEquals) {
              bg = "linear-gradient(145deg, #30d158, #1da847)";
              color = "#fff";
              hoverBg = "linear-gradient(145deg, #44e06a, #25c052)";
              activeBg = "linear-gradient(145deg, #22a843, #168a38)";
            } else if (isFunction) {
              bg = "linear-gradient(145deg, #3a3a3c, #2c2c2e)";
              color = "#e0e0e0";
              hoverBg = "linear-gradient(145deg, #505052, #3a3a3c)";
              activeBg = "linear-gradient(145deg, #242426, #1c1c1e)";
            } else {
              bg = "linear-gradient(145deg, #2c2c2e, #1e1e20)";
              color = "#f5f5f7";
              hoverBg = "linear-gradient(145deg, #3e3e40, #2c2c2e)";
              activeBg = "linear-gradient(145deg, #1a1a1c, #111112)";
            }

            return (
              <button
                key={i}
                onClick={() => handleButton(btn)}
                style={{
                  background: bg,
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: "16px",
                  color,
                  fontSize: isFunction && btn.label === "AC" ? "1rem" : "1.3rem",
                  fontWeight: isOperator || isEquals ? "600" : "400",
                  height: "72px",
                  cursor: "pointer",
                  transition: "all 0.12s ease",
                  boxShadow: isOperator
                    ? "0 4px 14px rgba(255,159,10,0.25), inset 0 1px 0 rgba(255,255,255,0.15)"
                    : isEquals
                    ? "0 4px 14px rgba(48,209,88,0.25), inset 0 1px 0 rgba(255,255,255,0.15)"
                    : "0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
                  letterSpacing: "-0.01em",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = hoverBg;
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = isOperator
                    ? "0 8px 20px rgba(255,159,10,0.35), inset 0 1px 0 rgba(255,255,255,0.2)"
                    : isEquals
                    ? "0 8px 20px rgba(48,209,88,0.35), inset 0 1px 0 rgba(255,255,255,0.2)"
                    : "0 6px 16px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = bg;
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = isOperator
                    ? "0 4px 14px rgba(255,159,10,0.25), inset 0 1px 0 rgba(255,255,255,0.15)"
                    : isEquals
                    ? "0 4px 14px rgba(48,209,88,0.25), inset 0 1px 0 rgba(255,255,255,0.15)"
                    : "0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)";
                }}
                onMouseDown={e => {
                  e.currentTarget.style.background = activeBg;
                  e.currentTarget.style.transform = "scale(0.94) translateY(1px)";
                }}
                onMouseUp={e => {
                  e.currentTarget.style.background = hoverBg;
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{
          textAlign: "center",
          paddingBottom: "14px",
          fontSize: "0.6rem",
          color: "rgba(255,255,255,0.15)",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}>
          Scientific Calculator
        </div>
      </div>
    </div>
  );
}