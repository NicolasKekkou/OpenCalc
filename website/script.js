/* ==========================================================================
   OpenCalc — site interactions
   ========================================================================== */

(() => {
    "use strict";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------------------
       Header + mobile navigation
       ---------------------------------------------------------------------- */

    const header = document.querySelector(".site-header");
    const menuToggle = document.querySelector(".menu-toggle");
    const primaryNav = document.getElementById("primary-nav");

    function closeMenu() {
        if (!header || !menuToggle) return;
        header.classList.remove("menu-open");
        menuToggle.setAttribute("aria-expanded", "false");
        const label = menuToggle.querySelector(".sr-only");
        if (label) label.textContent = "Open menu";
    }

    if (header) {
        const updateHeader = () => {
            header.classList.toggle("is-scrolled", window.scrollY > 8);
        };
        updateHeader();
        window.addEventListener("scroll", updateHeader, { passive: true });
    }

    if (menuToggle && header) {
        menuToggle.addEventListener("click", () => {
            const open = !header.classList.contains("menu-open");
            header.classList.toggle("menu-open", open);
            menuToggle.setAttribute("aria-expanded", String(open));
            const label = menuToggle.querySelector(".sr-only");
            if (label) label.textContent = open ? "Close menu" : "Open menu";
        });

        primaryNav?.addEventListener("click", (event) => {
            if (event.target.closest("a")) closeMenu();
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && header.classList.contains("menu-open")) {
                closeMenu();
                menuToggle.focus();
            }
        });

        document.addEventListener("click", (event) => {
            if (header.classList.contains("menu-open") && !header.contains(event.target)) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 900) closeMenu();
        });
    }

    /* ----------------------------------------------------------------------
       Scroll reveal
       ---------------------------------------------------------------------- */

    const revealElements = document.querySelectorAll(".reveal");

    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach((element) => element.classList.add("in"));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

        revealElements.forEach((element) => revealObserver.observe(element));
    }

    /* ----------------------------------------------------------------------
       Architecture tabs
       ---------------------------------------------------------------------- */

    const archTabs = Array.from(document.querySelectorAll("[data-arch-tab]"));
    const archPanels = Array.from(document.querySelectorAll("[data-arch-panel]"));
    const board = document.querySelector(".board");
    const boardArch = document.getElementById("board-arch");
    const boardSvg = document.querySelector(".board-svg");

    const archLabels = {
        riscv: "RISC-V",
        arm: "ARM",
        xtensa: "Xtensa"
    };

    function activateArch(tab, moveFocus = false) {
        if (!tab) return;
        const arch = tab.dataset.archTab;

        archTabs.forEach((item) => {
            const selected = item === tab;
            item.classList.toggle("is-active", selected);
            item.setAttribute("aria-selected", String(selected));
            item.tabIndex = selected ? 0 : -1;
        });

        archPanels.forEach((panel) => {
            panel.hidden = panel.dataset.archPanel !== arch;
        });

        if (board) board.dataset.arch = arch;
        if (boardArch) boardArch.textContent = archLabels[arch] || arch;
        if (boardSvg) {
            boardSvg.setAttribute(
                "aria-label",
                `Stylised OpenCalc development board for ${archLabels[arch] || arch} processors`
            );
        }

        if (moveFocus) tab.focus();
    }

    archTabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activateArch(tab));

        tab.addEventListener("keydown", (event) => {
            let nextIndex = null;

            if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                nextIndex = (index + 1) % archTabs.length;
            } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                nextIndex = (index - 1 + archTabs.length) % archTabs.length;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = archTabs.length - 1;
            }

            if (nextIndex !== null) {
                event.preventDefault();
                activateArch(archTabs[nextIndex], true);
            }
        });
    });

    /* ----------------------------------------------------------------------
       Calculator
       ---------------------------------------------------------------------- */

    const calculator = document.querySelector(".calculator");
    const expressionEl = document.getElementById("calc-expr");
    const resultEl = document.getElementById("calc-result");
    const graphCanvas = document.getElementById("calc-graph");
    const keypad = document.getElementById("calc-keys");
    const screen = document.querySelector(".calc-screen");

    const MATH_FUNCTIONS = {
        sin: Math.sin,
        cos: Math.cos,
        tan: Math.tan,
        asin: Math.asin,
        acos: Math.acos,
        atan: Math.atan,
        sqrt: Math.sqrt,
        abs: Math.abs,
        ln: Math.log,
        log: Math.log10,
        exp: Math.exp
    };

    function tokenize(source) {
        const normalized = source
            .replace(/π/g, "pi")
            .replace(/×/g, "*")
            .replace(/÷/g, "/")
            .replace(/−/g, "-");

        const tokens = [];
        let index = 0;

        while (index < normalized.length) {
            const character = normalized[index];

            if (/\s/.test(character)) {
                index += 1;
                continue;
            }

            if (/[0-9.]/.test(character)) {
                let end = index;
                while (end < normalized.length && /[0-9.]/.test(normalized[end])) end += 1;
                const rawNumber = normalized.slice(index, end);
                const value = Number(rawNumber);
                if (!Number.isFinite(value)) throw new SyntaxError("Invalid number");
                tokens.push({ type: "number", value });
                index = end;
                continue;
            }

            if (/[a-zA-Z]/.test(character)) {
                let end = index;
                while (end < normalized.length && /[a-zA-Z]/.test(normalized[end])) end += 1;
                const word = normalized.slice(index, end).toLowerCase();
                index = end;

                if (word === "x") {
                    tokens.push({ type: "variable" });
                } else if (word === "pi") {
                    tokens.push({ type: "number", value: Math.PI });
                } else if (word === "e") {
                    tokens.push({ type: "number", value: Math.E });
                } else if (Object.prototype.hasOwnProperty.call(MATH_FUNCTIONS, word)) {
                    tokens.push({ type: "function", name: word });
                } else {
                    throw new SyntaxError("Unknown name");
                }
                continue;
            }

            if (character === "π") {
                tokens.push({ type: "number", value: Math.PI });
                index += 1;
                continue;
            }

            if ("+-*/^%()".includes(character)) {
                tokens.push({ type: character });
                index += 1;
                continue;
            }

            throw new SyntaxError("Unexpected character");
        }

        return tokens;
    }

    function compileExpression(source) {
        const tokens = tokenize(source);
        if (!tokens.length) throw new SyntaxError("Empty expression");

        let position = 0;
        const usesX = tokens.some((token) => token.type === "variable");

        function peek() {
            return tokens[position] || null;
        }

        function consume(type) {
            const token = tokens[position];
            if (!token || token.type !== type) throw new SyntaxError(`Expected ${type}`);
            position += 1;
            return token;
        }

        function startsPrimary(token) {
            return Boolean(token) && ["number", "variable", "function", "("].includes(token.type);
        }

        function parseExpression() {
            let node = parseTerm();

            while (peek() && (peek().type === "+" || peek().type === "-")) {
                const operator = tokens[position].type;
                position += 1;
                node = { type: "binary", operator, left: node, right: parseTerm() };
            }

            return node;
        }

        function parseTerm() {
            let node = parseUnary();

            while (peek()) {
                const token = peek();

                if (token.type === "*" || token.type === "/" || token.type === "%") {
                    position += 1;
                    node = { type: "binary", operator: token.type, left: node, right: parseUnary() };
                    continue;
                }

                if (startsPrimary(token)) {
                    node = { type: "binary", operator: "*", left: node, right: parseUnary() };
                    continue;
                }

                break;
            }

            return node;
        }

        function parseUnary() {
            const token = peek();
            if (token && (token.type === "+" || token.type === "-")) {
                position += 1;
                return { type: "unary", operator: token.type, argument: parseUnary() };
            }
            return parsePower();
        }

        function parsePower() {
            let base = parsePrimary();

            if (peek() && peek().type === "^") {
                position += 1;
                base = { type: "binary", operator: "^", left: base, right: parseUnary() };
            }

            return base;
        }

        function parseFunctionArgument() {
            if (peek() && peek().type === "(") {
                position += 1;
                const node = parseExpression();
                consume(")");
                return node;
            }
            return parsePower();
        }

        function parsePrimary() {
            const token = peek();
            if (!token) throw new SyntaxError("Unexpected end");

            if (token.type === "number") {
                position += 1;
                return { type: "number", value: token.value };
            }

            if (token.type === "variable") {
                position += 1;
                return { type: "variable" };
            }

            if (token.type === "function") {
                position += 1;
                return { type: "function", name: token.name, argument: parseFunctionArgument() };
            }

            if (token.type === "(") {
                position += 1;
                const node = parseExpression();
                consume(")");
                return node;
            }

            throw new SyntaxError("Unexpected token");
        }

        const tree = parseExpression();
        if (position !== tokens.length) throw new SyntaxError("Unexpected token");

        function evaluateNode(node, x) {
            switch (node.type) {
                case "number":
                    return node.value;
                case "variable":
                    return x;
                case "unary": {
                    const value = evaluateNode(node.argument, x);
                    return node.operator === "-" ? -value : value;
                }
                case "function":
                    return MATH_FUNCTIONS[node.name](evaluateNode(node.argument, x));
                case "binary": {
                    const left = evaluateNode(node.left, x);
                    const right = evaluateNode(node.right, x);

                    switch (node.operator) {
                        case "+": return left + right;
                        case "-": return left - right;
                        case "*": return left * right;
                        case "/": return left / right;
                        case "%": return left % right;
                        case "^": return Math.pow(left, right);
                        default: return NaN;
                    }
                }
                default:
                    return NaN;
            }
        }

        return {
            evaluate: (x) => evaluateNode(tree, x),
            usesX
        };
    }

    function formatNumber(value) {
        if (!Number.isFinite(value)) return "undefined";
        const magnitude = Math.abs(value);

        if (magnitude !== 0 && (magnitude >= 1e6 || magnitude < 1e-4)) {
            return value.toExponential(3).replace("e+", "e");
        }

        return String(Number(value.toFixed(6)));
    }

    if (calculator && expressionEl && resultEl && graphCanvas && keypad) {
        let expression = "sin(x)";
        let activeCompiled = compileExpression(expression);
        let refreshQueued = false;
        let animationFrame = 0;
        let renderVersion = 0;
        let flashTimer = 0;
        let resizeQueued = false;

        function drawGraph(compiled, animate = true) {
            const rect = graphCanvas.getBoundingClientRect();
            if (rect.width < 2 || rect.height < 2) return;

            const width = rect.width;
            const height = rect.height;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const pixelWidth = Math.max(1, Math.round(width * dpr));
            const pixelHeight = Math.max(1, Math.round(height * dpr));

            if (graphCanvas.width !== pixelWidth || graphCanvas.height !== pixelHeight) {
                graphCanvas.width = pixelWidth;
                graphCanvas.height = pixelHeight;
            }

            const context = graphCanvas.getContext("2d");
            if (!context) return;

            const xMin = -10;
            const xMax = 10;
            const yMin = -6;
            const yMax = 6;
            const mapX = (x) => ((x - xMin) / (xMax - xMin)) * width;
            const mapY = (y) => height - ((y - yMin) / (yMax - yMin)) * height;

            const version = ++renderVersion;
            window.cancelAnimationFrame(animationFrame);

            function paint(progress) {
                if (version !== renderVersion) return;

                context.setTransform(dpr, 0, 0, dpr, 0, 0);
                context.clearRect(0, 0, width, height);
                context.lineWidth = 1;

                for (let gridX = Math.ceil(xMin); gridX <= xMax; gridX += 1) {
                    const x = Math.round(mapX(gridX)) + 0.5;
                    context.strokeStyle = gridX === 0
                        ? "rgba(204, 255, 102, 0.2)"
                        : "rgba(234, 245, 238, 0.055)";
                    context.beginPath();
                    context.moveTo(x, 0);
                    context.lineTo(x, height);
                    context.stroke();
                }

                for (let gridY = Math.ceil(yMin); gridY <= yMax; gridY += 1) {
                    const y = Math.round(mapY(gridY)) + 0.5;
                    context.strokeStyle = gridY === 0
                        ? "rgba(204, 255, 102, 0.2)"
                        : "rgba(234, 245, 238, 0.055)";
                    context.beginPath();
                    context.moveTo(0, y);
                    context.lineTo(width, y);
                    context.stroke();
                }

                if (!compiled) return;

                const cutoff = xMin + (xMax - xMin) * progress;
                const steps = Math.max(320, Math.round(width * 2));
                let drawing = false;
                let lastPoint = null;

                context.beginPath();

                for (let step = 0; step <= steps; step += 1) {
                    const x = xMin + (xMax - xMin) * (step / steps);
                    if (x > cutoff) break;

                    let y;
                    try {
                        y = compiled.evaluate(x);
                    } catch {
                        y = NaN;
                    }

                    if (!Number.isFinite(y) || Math.abs(y) > 1e6) {
                        drawing = false;
                        continue;
                    }

                    const screenX = mapX(x);
                    const screenY = mapY(y);

                    if (!drawing) {
                        context.moveTo(screenX, screenY);
                        drawing = true;
                    } else {
                        context.lineTo(screenX, screenY);
                    }

                    lastPoint = { x: screenX, y: screenY };
                }

                context.strokeStyle = "#ccff66";
                context.lineWidth = 2;
                context.lineJoin = "round";
                context.lineCap = "round";
                context.shadowColor = "rgba(204, 255, 102, 0.55)";
                context.shadowBlur = 9;
                context.stroke();
                context.shadowBlur = 0;

                if (lastPoint && progress > 0.995) {
                    context.beginPath();
                    context.arc(lastPoint.x, lastPoint.y, 2.4, 0, Math.PI * 2);
                    context.fillStyle = "#ccff66";
                    context.fill();
                }
            }

            if (!animate || reduceMotion) {
                paint(1);
                return;
            }

            const startedAt = performance.now();
            const duration = 420;

            function step(now) {
                if (version !== renderVersion) return;
                const elapsed = Math.min(1, (now - startedAt) / duration);
                const eased = 1 - Math.pow(1 - elapsed, 3);
                paint(eased);

                if (elapsed < 1) {
                    animationFrame = window.requestAnimationFrame(step);
                }
            }

            animationFrame = window.requestAnimationFrame(step);
        }

        function refresh() {
            expressionEl.textContent = expression || "f(x) =";

            if (!expression.trim()) {
                activeCompiled = null;
                resultEl.textContent = "enter a function";
                resultEl.classList.remove("is-error");
                drawGraph(null, false);
                return;
            }

            try {
                activeCompiled = compileExpression(expression);
            } catch {
                activeCompiled = null;
                resultEl.textContent = "incomplete expression";
                resultEl.classList.add("is-error");
                drawGraph(null, false);
                return;
            }

            resultEl.classList.remove("is-error");

            if (activeCompiled.usesX) {
                resultEl.textContent = "f(x) plotted";
            } else {
                let value;
                try {
                    value = activeCompiled.evaluate(0);
                } catch {
                    value = NaN;
                }
                resultEl.textContent = Number.isFinite(value)
                    ? `= ${formatNumber(value)}`
                    : "not a real number";
            }

            drawGraph(activeCompiled, true);
        }

        function scheduleRefresh() {
            if (refreshQueued) return;
            refreshQueued = true;
            window.requestAnimationFrame(() => {
                refreshQueued = false;
                refresh();
            });
        }

        function setExpression(nextValue) {
            expression = nextValue.slice(0, 64);
            scheduleRefresh();
        }

        function flashScreen() {
            calculator.classList.remove("is-solved");
            void calculator.offsetWidth;
            calculator.classList.add("is-solved");
            window.clearTimeout(flashTimer);
            flashTimer = window.setTimeout(() => {
                calculator.classList.remove("is-solved");
            }, 560);
        }

        function evaluate() {
            refresh();
            flashScreen();
        }

        keypad.addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;

            const action = button.dataset.key;

            if (action === "clear") {
                setExpression("");
            } else if (action === "delete") {
                setExpression(expression.slice(0, -1));
            } else if (action === "equals") {
                evaluate();
            } else if (button.dataset.insert !== undefined) {
                setExpression(expression + button.dataset.insert);
            }
        });

        calculator.addEventListener("keydown", (event) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            if (event.target.closest("button")) return;

            const key = event.key;

            if (key === "Enter" || key === "=") {
                event.preventDefault();
                evaluate();
                return;
            }

            if (key === "Backspace") {
                event.preventDefault();
                setExpression(expression.slice(0, -1));
                return;
            }

            if (key === "Escape") {
                event.preventDefault();
                setExpression("");
                return;
            }

            if (key.toLowerCase() === "x") {
                event.preventDefault();
                setExpression(`${expression}x`);
                return;
            }

            if (key.toLowerCase() === "p" || key === "π") {
                event.preventDefault();
                setExpression(`${expression}π`);
                return;
            }

            if (/^[0-9.+\-*/^%()]$/.test(key)) {
                event.preventDefault();
                setExpression(expression + key);
            }
        });

        screen?.addEventListener("pointerdown", (event) => {
            if (event.target.closest("button")) return;
            calculator.focus({ preventScroll: true });
        });

        const resizeObserver = "ResizeObserver" in window
            ? new ResizeObserver(() => {
                if (resizeQueued) return;
                resizeQueued = true;
                window.requestAnimationFrame(() => {
                    resizeQueued = false;
                    if (activeCompiled) {
                        drawGraph(activeCompiled, false);
                    } else {
                        drawGraph(null, false);
                    }
                });
            })
            : null;

        resizeObserver?.observe(graphCanvas);

        window.addEventListener("resize", () => {
            if (activeCompiled) drawGraph(activeCompiled, false);
        });

        refresh();

        if (document.fonts?.ready) {
            document.fonts.ready.then(() => {
                if (activeCompiled) drawGraph(activeCompiled, false);
            });
        }
    }
})();
