// Single symbols and everyday notation. Like the expressions in snippets.ts, each one is
// math-mode content that needs only amsmath and amssymb.

import type { Snippet } from "./snippets";

/** [title, tex, extra search words, what to show in the preview if the tex is invisible alone] */
type Entry = [string, string, string?, string?];

const r = String.raw;

const greek = (names: string, prefix = ""): Entry[] =>
  names.split(" ").map((name) => [`${prefix}${name}`, `\\${name}`, "greek"]);

const library: Record<string, Entry[]> = {
  "Greek Letters": [
    ...greek("alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi"),
    ...greek("pi varpi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega"),
    ...["Gamma", "Delta", "Theta", "Lambda", "Xi", "Pi", "Sigma", "Upsilon", "Phi", "Psi", "Omega"].map(
      (name): Entry => [`Capital ${name}`, `\\${name}`, "greek uppercase"],
    ),
  ],
  Operators: [
    ["Plus or minus", r`\pm`],
    ["Minus or plus", r`\mp`],
    ["Times", r`\times`, "multiply cross product"],
    ["Divide", r`\div`],
    ["Centered dot", r`\cdot`, "multiply product"],
    ["Composition", r`\circ`, "compose hadamard"],
    ["Star", r`\star`],
    ["Asterisk", r`\ast`, "convolution"],
    ["Direct sum", r`\oplus`],
    ["Kronecker product", r`\otimes`, "tensor"],
    ["Hadamard product", r`\odot`, "elementwise"],
    ["Fraction", r`\frac{a}{b}`, "divide ratio"],
    ["Display fraction", r`\dfrac{a}{b}`, "large ratio"],
    ["Square root", r`\sqrt{x}`],
    ["Nth root", r`\sqrt[n]{x}`],
    ["Superscript", r`x^{2}`, "power exponent"],
    ["Subscript", r`x_{i}`, "index"],
    ["Subscript and superscript", r`x_{it}^{2}`, "index power"],
    ["Binomial coefficient", r`\binom{n}{k}`, "choose combinations"],
    ["Factorial", r`n!`],
    ["Sum", r`\sum_{i=1}^{n} x_i`, "summation sigma"],
    ["Double sum", r`\sum_{i=1}^{N} \sum_{t=1}^{T} x_{it}`, "summation panel"],
    ["Product", r`\prod_{i=1}^{n} x_i`, "multiply pi"],
    ["Maximum", r`\max_{x} f(x)`],
    ["Minimum", r`\min_{x} f(x)`],
    ["Supremum", r`\sup_{x \in X} f(x)`],
    ["Infimum", r`\inf_{x \in X} f(x)`],
    ["Argmax", r`\operatorname*{arg\,max}_{x} f(x)`, "argmax arg max"],
    ["Argmin", r`\operatorname*{arg\,min}_{x} f(x)`, "argmin arg min"],
    ["Natural log", r`\ln x`, "logarithm"],
    ["Logarithm", r`\log x`],
    ["Exponential", r`\exp(x)`],
    ["Custom operator", r`\operatorname{name}(x)`, "upright function"],
  ],
  Relations: [
    ["Not equal", r`\neq`, "!="],
    ["Less than or equal", r`\leq`, "<= le"],
    ["Greater than or equal", r`\geq`, ">= ge"],
    ["Much less than", r`\ll`],
    ["Much greater than", r`\gg`],
    ["Approximately equal", r`\approx`],
    ["Equivalent", r`\equiv`, "identical congruent defined as definition identity"],
    ["Colon equals", r`:=`, "definition assign"],
    ["Equals by definition", r`\triangleq`, "definition"],
    ["Similar or distributed as", r`\sim`, "tilde indifference"],
    ["Similar or equal", r`\simeq`],
    ["Congruent", r`\cong`, "isomorphic"],
    ["Proportional to", r`\propto`],
    ["Less than or similar", r`\lesssim`],
    ["Greater than or similar", r`\gtrsim`],
    ["Strictly preferred", r`\succ`, "preference succeeds"],
    ["Weakly preferred", r`\succsim`, "preference at least as good"],
    ["Weakly preferred (curly)", r`\succcurlyeq`, "preference order"],
    ["Strictly less preferred", r`\prec`, "preference precedes"],
    ["Weakly less preferred", r`\precsim`, "preference"],
    ["Weakly less preferred (curly)", r`\preccurlyeq`, "preference order"],
    ["Indifferent", r`\sim`, "preference indifference"],
    ["Not strictly preferred", r`\nsucc`, "preference"],
    ["Perpendicular", r`\perp`, "orthogonal"],
    ["Independent", r`\perp\!\!\!\perp`, "independence statistically"],
    ["Parallel", r`\parallel`],
    ["Such that bar", r`\mid`, "given conditional divides"],
  ],
  Arrows: [
    ["Right arrow", r`\to`, "rightarrow maps tends"],
    ["Left arrow", r`\leftarrow`],
    ["Left right arrow", r`\leftrightarrow`],
    ["Long right arrow", r`\longrightarrow`],
    ["Implies", r`\implies`, "double arrow therefore"],
    ["Implied by", r`\impliedby`],
    ["If and only if", r`\iff`, "equivalence double arrow"],
    ["Double right arrow", r`\Rightarrow`],
    ["Double left arrow", r`\Leftarrow`],
    ["Maps to", r`\mapsto`, "function"],
    ["Correspondence", r`\rightrightarrows`, "set valued double arrow"],
    ["Onto", r`\twoheadrightarrow`, "surjective"],
    ["One to one", r`\hookrightarrow`, "injective embedding"],
    ["Up arrow", r`\uparrow`, "increase"],
    ["Down arrow", r`\downarrow`, "decrease"],
    ["Increasing limit", r`\nearrow`, "converges from below"],
    ["Decreasing limit", r`\searrow`, "converges from above"],
    ["Labelled arrow", r`\xrightarrow{n \to \infty}`, "text over arrow"],
    ["Text over symbol", r`\overset{a}{\sim}`, "overset asymptotically"],
    ["Text under symbol", r`\underset{x}{\longrightarrow}`, "underset"],
  ],
  "Sets and Logic": [
    ["Element of", r`\in`, "belongs member"],
    ["Not an element of", r`\notin`],
    ["Contains element", r`\ni`],
    ["Subset", r`\subset`],
    ["Subset or equal", r`\subseteq`],
    ["Proper subset", r`\subsetneq`, "strict"],
    ["Superset", r`\supset`],
    ["Superset or equal", r`\supseteq`],
    ["Union", r`\cup`],
    ["Intersection", r`\cap`],
    ["Big union", r`\bigcup_{i=1}^{n} A_i`],
    ["Big intersection", r`\bigcap_{i=1}^{n} A_i`],
    ["Set difference", r`\setminus`, "minus"],
    ["Complement", r`A^{c}`],
    ["Empty set", r`\emptyset`],
    ["Empty set (round)", r`\varnothing`, "null"],
    ["Set builder", r`\{ x \in X : x \geq 0 \}`, "braces such that"],
    ["Cartesian product", r`X \times Y`, "cross"],
    ["For all", r`\forall`, "every quantifier"],
    ["There exists", r`\exists`, "quantifier"],
    ["Does not exist", r`\nexists`],
    ["Exists a unique", r`\exists!`],
    ["Logical not", r`\neg`, "negation"],
    ["Logical and", r`\land`, "wedge meet"],
    ["Logical or", r`\lor`, "vee join"],
    ["Therefore", r`\therefore`],
    ["Because", r`\because`],
    ["End of proof", r`\blacksquare`, "qed"],
    ["End of proof (hollow)", r`\square`, "qed box"],
    ["Real numbers", r`\mathbb{R}`, "reals"],
    ["Real vectors", r`\mathbb{R}^{n}`, "euclidean space"],
    ["Nonnegative reals", r`\mathbb{R}_{+}`, "orthant"],
    ["Positive reals", r`\mathbb{R}_{++}`, "strictly"],
    ["Natural numbers", r`\mathbb{N}`],
    ["Integers", r`\mathbb{Z}`],
    ["Rational numbers", r`\mathbb{Q}`],
    ["Complex numbers", r`\mathbb{C}`],
  ],
  "Calculus and Limits": [
    ["Derivative", r`\frac{d f}{d x}`, "differentiate"],
    ["Second derivative", r`\frac{d^{2} f}{d x^{2}}`],
    ["Prime", r`f'(x)`, "derivative"],
    ["Double prime", r`f''(x)`, "second derivative"],
    ["Time derivative", r`\dot{x}`, "dot"],
    ["Second time derivative", r`\ddot{x}`, "double dot"],
    ["Partial symbol", r`\partial`],
    ["Partial derivative", r`\frac{\partial f}{\partial x}`],
    ["Second partial", r`\frac{\partial^{2} f}{\partial x^{2}}`],
    ["Cross partial", r`\frac{\partial^{2} f}{\partial x \partial y}`, "mixed"],
    ["Gradient", r`\nabla f(x)`, "nabla del"],
    ["Integral", r`\int f(x) \, dx`, "indefinite"],
    ["Definite integral", r`\int_{a}^{b} f(x) \, dx`],
    ["Improper integral", r`\int_{-\infty}^{\infty} f(x) \, dx`, "infinite"],
    ["Double integral", r`\iint f(x, y) \, dx \, dy`],
    ["Triple integral", r`\iiint f(x, y, z) \, dx \, dy \, dz`],
    ["Contour integral", r`\oint_{C} f(z) \, dz`, "closed"],
    ["Evaluated at", r`\left. \frac{d f}{d x} \right|_{x = x_0}`, "bar"],
    ["Limit", r`\lim_{x \to a} f(x)`],
    ["Limit at infinity", r`\lim_{n \to \infty} x_n`, "sequence"],
    ["Limit superior", r`\limsup_{n \to \infty} x_n`, "limsup"],
    ["Limit inferior", r`\liminf_{n \to \infty} x_n`, "liminf"],
    ["Infinity", r`\infty`],
    ["Change in", r`\Delta x`, "difference delta"],
    ["Big O", r`O(n)`, "order"],
    ["Little o", r`o(1)`, "order"],
  ],
  "Linear Algebra": [
    ["Vector (bold)", r`\mathbf{x}`],
    ["Vector (arrow)", r`\vec{x}`],
    ["Bold Greek vector", r`\boldsymbol{\beta}`, "boldsymbol"],
    ["Transpose", r`X^{\top}`, "matrix"],
    ["Transpose (prime)", r`X'`, "matrix"],
    ["Inverse", r`A^{-1}`, "matrix"],
    ["Determinant", r`\det(A)`],
    ["Trace", r`\operatorname{tr}(A)`],
    ["Rank", r`\operatorname{rank}(A)`],
    ["Diagonal", r`\operatorname{diag}(a_1, \ldots, a_n)`],
    ["Dimension", r`\dim(V)`],
    ["Inner product", r`\langle x, y \rangle`, "dot angle"],
    ["Norm", r`\lVert x \rVert`, "length"],
    ["Identity matrix", r`I_{n}`],
    ["Vector of ones", r`\mathbf{1}`, "indicator"],
    ["Matrix dimensions", r`A \in \mathbb{R}^{m \times n}`, "size"],
    ["Positive definite", r`A \succ 0`],
    ["Positive semidefinite", r`A \succeq 0`, "psd"],
    ["Negative definite", r`A \prec 0`],
    ["Negative semidefinite", r`A \preceq 0`, "nsd"],
  ],
  "Probability Notation": [
    ["Probability", r`\Pr(A)`],
    ["Probability (blackboard)", r`\mathbb{P}(A)`],
    ["Conditional probability", r`\Pr(A \mid B)`, "given"],
    ["Expectation", r`\mathbb{E}[X]`, "expected value mean"],
    ["Conditional expectation", r`\mathbb{E}[Y \mid X]`, "expected value given"],
    ["Variance", r`\operatorname{Var}(X)`],
    ["Covariance", r`\operatorname{Cov}(X, Y)`],
    ["Correlation", r`\operatorname{Corr}(X, Y)`],
    ["Indicator function", r`\mathbf{1}\{ x > 0 \}`, "dummy"],
    ["Distributed as", r`X \sim F`, "follows"],
    ["IID", r`\overset{iid}{\sim}`, "independent identically distributed"],
    ["Normal distribution", r`\mathcal{N}(\mu, \sigma^{2})`, "gaussian"],
    ["Uniform distribution", r`U[0, 1]`],
    ["Sample mean", r`\bar{X}`, "average bar"],
    ["Estimator", r`\hat{\theta}`, "hat"],
    ["Converges in probability", r`\xrightarrow{p}`, "plim consistency"],
    ["Converges in distribution", r`\xrightarrow{d}`, "asymptotic"],
    ["Converges almost surely", r`\xrightarrow{a.s.}`],
    ["Probability limit", r`\operatorname{plim}_{n \to \infty}`, "plim"],
  ],
  "Accents and Decorations": [
    ["Hat", r`\hat{x}`, "estimate"],
    ["Wide hat", r`\widehat{xy}`],
    ["Bar", r`\bar{x}`, "mean"],
    ["Overline", r`\overline{xy}`, "closure wide bar"],
    ["Underline", r`\underline{x}`, "lower bound"],
    ["Tilde", r`\tilde{x}`],
    ["Wide tilde", r`\widetilde{xy}`],
    ["Check", r`\check{x}`],
    ["Breve", r`\breve{x}`],
    ["Ring", r`\mathring{x}`],
    ["Optimal value", r`x^{*}`, "star asterisk"],
    ["Underbrace", r`\underbrace{a + b}_{\text{label}}`, "annotate"],
    ["Overbrace", r`\overbrace{a + b}^{\text{label}}`, "annotate"],
    ["Boxed", r`\boxed{y = x}`, "frame highlight"],
  ],
  Brackets: [
    ["Parentheses (auto size)", r`\left( x \right)`, "round left right"],
    ["Square brackets (auto size)", r`\left[ x \right]`, "left right"],
    ["Braces (auto size)", r`\left\{ x \right\}`, "curly set left right"],
    ["Angle brackets", r`\left\langle x \right\rangle`],
    ["Absolute value", r`\left| x \right|`, "modulus abs"],
    ["Double bars", r`\left\| x \right\|`, "norm"],
    ["Floor", r`\lfloor x \rfloor`, "round down"],
    ["Ceiling", r`\lceil x \rceil`, "round up"],
    ["Open interval", r`(a, b)`],
    ["Closed interval", r`[a, b]`],
    ["Big parentheses", r`\bigl( x \bigr)`, "manual size"],
    ["Bigger parentheses", r`\Bigl( x \Bigr)`, "manual size"],
  ],
  Fonts: [
    ["Bold", r`\mathbf{A}`, "mathbf"],
    ["Bold italic", r`\boldsymbol{x}`],
    ["Blackboard bold", r`\mathbb{X}`, "double struck mathbb"],
    ["Calligraphic", r`\mathcal{L}`, "script lagrangian mathcal"],
    ["Fraktur", r`\mathfrak{g}`, "gothic"],
    ["Roman (upright)", r`\mathrm{d}x`, "mathrm"],
    ["Sans serif", r`\mathsf{A}`],
    ["Typewriter", r`\mathtt{A}`, "monospace"],
    ["Text inside math", r`\text{if } x > 0`, "words"],
    ["Script ell", r`\ell`, "likelihood"],
  ],
  "Matrices, Cases and Alignment": [
    [
      "Matrix (parentheses)",
      r`\begin{pmatrix}
  a & b \\
  c & d
\end{pmatrix}`,
      "pmatrix",
    ],
    [
      "Matrix (brackets)",
      r`\begin{bmatrix}
  a & b \\
  c & d
\end{bmatrix}`,
      "bmatrix",
    ],
    [
      "Matrix (plain)",
      r`\begin{matrix}
  a & b \\
  c & d
\end{matrix}`,
    ],
    [
      "Determinant bars",
      r`\begin{vmatrix}
  a & b \\
  c & d
\end{vmatrix}`,
      "vmatrix matrix",
    ],
    [
      "General matrix",
      r`\begin{bmatrix}
  a_{11} & \cdots & a_{1n} \\
  \vdots & \ddots & \vdots \\
  a_{m1} & \cdots & a_{mn}
\end{bmatrix}`,
      "m by n dots",
    ],
    [
      "Column vector",
      r`\begin{pmatrix}
  x_1 \\
  \vdots \\
  x_n
\end{pmatrix}`,
      "matrix",
    ],
    ["Row vector", r`\begin{pmatrix} x_1 & \cdots & x_n \end{pmatrix}`, "matrix"],
    [
      "Cases",
      r`f(x) =
\begin{cases}
  x & \text{if } x \geq 0 \\
  -x & \text{otherwise}
\end{cases}`,
      "piecewise",
    ],
    [
      "Aligned equations",
      r`\begin{aligned}
  y &= a + b \\
    &= c
\end{aligned}`,
      "align multiline",
    ],
    [
      "System of equations",
      r`\left\{
\begin{aligned}
  a x + b y &= c \\
  d x + e y &= f
\end{aligned}
\right.`,
      "simultaneous brace",
    ],
    [
      "Maximize subject to",
      r`\begin{aligned}
  \max_{x} \quad & f(x) \\
  \text{s.t.} \quad & g(x) \leq 0
\end{aligned}`,
      "optimization constraint st",
    ],
  ],
  "Dots and Spacing": [
    ["Low dots", r`\ldots`, "ellipsis"],
    ["Centered dots", r`\cdots`, "ellipsis"],
    ["Vertical dots", r`\vdots`, "ellipsis"],
    ["Diagonal dots", r`\ddots`, "ellipsis"],
    ["Thin space", r`\,`, "spacing", r`a \, b`],
    ["Medium space", r`\:`, "spacing", r`a \: b`],
    ["Thick space", r`\;`, "spacing", r`a \; b`],
    ["Quad space", r`\quad`, "spacing", r`a \quad b`],
    ["Double quad space", r`\qquad`, "spacing", r`a \qquad b`],
    ["Negative space", r`\!`, "spacing tighten", r`a \! b`],
  ],
};

export const symbolCategories = Object.keys(library);

const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");

export const symbols: Snippet[] = Object.entries(library).flatMap(([category, entries]) =>
  entries.map(([title, tex, words = "", preview]) => {
    // Search by command too, with or without the backslash.
    const commands = tex.match(/\\[a-zA-Z]+/g) ?? [];
    return {
      id: `sym-${slug(title)}`,
      title,
      category,
      keywords: [...words.split(" "), ...commands, ...commands.map((c) => c.slice(1))].filter(Boolean),
      tex,
      preview,
    };
  }),
);
