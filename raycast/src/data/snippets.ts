// Every snippet is math-mode content that needs only amsmath and amssymb.
// `npm test` renders each one and compiles them all with pdflatex when it is installed.

export type Snippet = {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  tex: string;
  /** What to render when `tex` shows nothing on its own, such as a space. */
  preview?: string;
};

type Entry = [id: string, title: string, keywords: string, tex: string];

const r = String.raw;

const library: Record<string, Entry[]> = {
  "Consumer Theory": [
    ["cobb-douglas-utility", "Cobb-Douglas utility", "preferences", r`u(x_1, x_2) = x_1^{\alpha} x_2^{1-\alpha}`],
    [
      "ces-utility",
      "CES utility",
      "constant elasticity substitution preferences",
      r`u(x_1, x_2) = \left( \alpha x_1^{\rho} + (1-\alpha) x_2^{\rho} \right)^{1/\rho}`,
    ],
    ["crra-utility", "CRRA utility", "isoelastic risk aversion", r`u(c) = \frac{c^{1-\sigma} - 1}{1-\sigma}`],
    ["cara-utility", "CARA utility", "exponential risk aversion", r`u(c) = -\frac{1}{a} e^{-a c}`],
    [
      "utility-maximization",
      "Utility maximization problem",
      "ump budget constraint",
      r`\max_{x \in \mathbb{R}^n_+} u(x) \quad \text{s.t.} \quad p \cdot x \le m`,
    ],
    [
      "expenditure-minimization",
      "Expenditure minimization problem",
      "emp hicksian",
      r`e(p, \bar{u}) = \min_{x \in \mathbb{R}^n_+} p \cdot x \quad \text{s.t.} \quad u(x) \ge \bar{u}`,
    ],
    [
      "marginal-rate-substitution",
      "Marginal rate of substitution",
      "mrs tangency",
      r`MRS_{12} = \frac{\partial u / \partial x_1}{\partial u / \partial x_2} = \frac{p_1}{p_2}`,
    ],
    [
      "roys-identity",
      "Roy's identity",
      "marshallian demand indirect utility",
      r`x_i(p, m) = -\frac{\partial v(p, m) / \partial p_i}{\partial v(p, m) / \partial m}`,
    ],
    [
      "shephards-lemma",
      "Shephard's lemma",
      "hicksian demand expenditure",
      r`h_i(p, \bar{u}) = \frac{\partial e(p, \bar{u})}{\partial p_i}`,
    ],
    [
      "slutsky-equation",
      "Slutsky equation",
      "income substitution effect",
      r`\frac{\partial x_i(p, m)}{\partial p_j} = \frac{\partial h_i(p, u)}{\partial p_j} - x_j(p, m) \frac{\partial x_i(p, m)}{\partial m}`,
    ],
    [
      "price-elasticity",
      "Price elasticity of demand",
      "elasticity",
      r`\varepsilon_{ij} = \frac{\partial x_i}{\partial p_j} \frac{p_j}{x_i}`,
    ],
    [
      "arrow-pratt",
      "Arrow-Pratt risk aversion",
      "absolute relative coefficient",
      r`A(w) = -\frac{u''(w)}{u'(w)}, \qquad R(w) = -\frac{w\, u''(w)}{u'(w)}`,
    ],
    ["expected-utility", "Expected utility", "von neumann morgenstern lottery", r`U(L) = \sum_{s=1}^{S} \pi_s u(c_s)`],
  ],
  "Producer Theory and IO": [
    ["cobb-douglas-production", "Cobb-Douglas production", "tfp output", r`Y = A K^{\alpha} L^{1-\alpha}`],
    [
      "ces-production",
      "CES production",
      "elasticity substitution",
      r`Y = A \left( \alpha K^{\frac{\sigma-1}{\sigma}} + (1-\alpha) L^{\frac{\sigma-1}{\sigma}} \right)^{\frac{\sigma}{\sigma-1}}`,
    ],
    ["profit-maximization", "Profit maximization", "firm", r`\pi(p, w) = \max_{x \ge 0} \; p f(x) - w \cdot x`],
    [
      "cost-minimization",
      "Cost minimization",
      "cost function",
      r`c(w, y) = \min_{x \ge 0} w \cdot x \quad \text{s.t.} \quad f(x) \ge y`,
    ],
    [
      "hotellings-lemma",
      "Hotelling's lemma",
      "supply profit function",
      r`y(p, w) = \frac{\partial \pi(p, w)}{\partial p}, \qquad x_i(p, w) = -\frac{\partial \pi(p, w)}{\partial w_i}`,
    ],
    ["lerner-index", "Lerner index", "markup market power monopoly", r`\frac{p - MC}{p} = -\frac{1}{\varepsilon_D}`],
    ["hhi", "Herfindahl-Hirschman index", "concentration hhi", r`HHI = \sum_{i=1}^{N} s_i^2`],
    [
      "logit-demand",
      "Logit demand share",
      "discrete choice market share",
      r`s_{jt} = \frac{\exp(x_{jt}'\beta - \alpha p_{jt} + \xi_{jt})}{1 + \sum_{k=1}^{J} \exp(x_{kt}'\beta - \alpha p_{kt} + \xi_{kt})}`,
    ],
    [
      "berry-inversion",
      "Berry inversion",
      "blp mean utility",
      r`\ln s_{jt} - \ln s_{0t} = x_{jt}'\beta - \alpha p_{jt} + \xi_{jt}`,
    ],
    [
      "blp-share",
      "Random coefficients logit share",
      "blp mixed logit",
      r`s_{jt} = \int \frac{\exp(\delta_{jt} + \mu_{ijt})}{1 + \sum_{k=1}^{J} \exp(\delta_{kt} + \mu_{ikt})} \, dF(\nu_i)`,
    ],
  ],
  "Optimization and Math": [
    [
      "lagrangian",
      "Lagrangian",
      "constrained optimization multiplier",
      r`\mathcal{L}(x, \lambda) = f(x) + \lambda \left( m - g(x) \right)`,
    ],
    [
      "kkt",
      "Karush-Kuhn-Tucker conditions",
      "kkt complementary slackness inequality",
      r`\begin{aligned}
\nabla f(x^*) - \sum_{j=1}^{m} \lambda_j \nabla g_j(x^*) &= 0 \\
g_j(x^*) \le 0, \quad \lambda_j &\ge 0 \\
\lambda_j \, g_j(x^*) &= 0
\end{aligned}`,
    ],
    [
      "envelope-theorem",
      "Envelope theorem",
      "value function derivative",
      r`\frac{d V(\theta)}{d \theta} = \left. \frac{\partial \mathcal{L}(x, \lambda, \theta)}{\partial \theta} \right|_{x = x^*(\theta),\, \lambda = \lambda^*(\theta)}`,
    ],
    [
      "implicit-function",
      "Implicit function theorem",
      "comparative statics",
      r`\frac{d x^*}{d \theta} = -\frac{\partial F / \partial \theta}{\partial F / \partial x}`,
    ],
    ["argmax", "Argmax", "maximizer", r`x^* \in \operatorname*{arg\,max}_{x \in X} f(x)`],
    [
      "hessian",
      "Hessian matrix",
      "second order conditions",
      r`H = \begin{pmatrix} f_{11} & f_{12} \\ f_{21} & f_{22} \end{pmatrix}`,
    ],
    [
      "taylor",
      "Second-order Taylor expansion",
      "approximation",
      r`f(x) \approx f(a) + f'(a)(x-a) + \frac{1}{2} f''(a)(x-a)^2`,
    ],
    [
      "log-linearization",
      "Log-linearization",
      "dsge hat deviation steady state",
      r`\hat{x}_t = \ln x_t - \ln \bar{x} \approx \frac{x_t - \bar{x}}{\bar{x}}`,
    ],
  ],
  "Macro and Dynamics": [
    [
      "bellman",
      "Bellman equation",
      "dynamic programming value function",
      r`V(k) = \max_{k' \in \Gamma(k)} \left\{ u\big(f(k) - k'\big) + \beta V(k') \right\}`,
    ],
    [
      "bellman-stochastic",
      "Stochastic Bellman equation",
      "dynamic programming uncertainty",
      r`V(k, z) = \max_{k'} \left\{ u(c) + \beta \, \mathbb{E}\left[ V(k', z') \mid z \right] \right\}`,
    ],
    [
      "euler-equation",
      "Consumption Euler equation",
      "intertemporal",
      r`u'(c_t) = \beta \, \mathbb{E}_t \left[ (1 + r_{t+1}) \, u'(c_{t+1}) \right]`,
    ],
    [
      "lifetime-utility",
      "Discounted lifetime utility",
      "preferences discount factor",
      r`\mathbb{E}_0 \sum_{t=0}^{\infty} \beta^t u(c_t)`,
    ],
    ["transversality", "Transversality condition", "tvc", r`\lim_{t \to \infty} \beta^t u'(c_t) \, k_{t+1} = 0`],
    ["capital-accumulation", "Law of motion of capital", "investment depreciation", r`k_{t+1} = (1-\delta) k_t + i_t`],
    ["solow", "Solow model", "growth steady state", r`\dot{k} = s f(k) - (n + g + \delta) k`],
    [
      "ramsey",
      "Ramsey-Cass-Koopmans system",
      "growth keynes",
      r`\begin{aligned}
\frac{\dot{c}}{c} &= \frac{f'(k) - \delta - \rho - \theta g}{\theta} \\
\dot{k} &= f(k) - c - (n + g + \delta) k
\end{aligned}`,
    ],
    [
      "hamiltonian",
      "Current-value Hamiltonian",
      "optimal control continuous time",
      r`\mathcal{H}(c, k, \mu) = u(c) + \mu \left( f(k) - c - \delta k \right)`,
    ],
    [
      "hjb",
      "Hamilton-Jacobi-Bellman equation",
      "hjb continuous time",
      r`\rho V(x) = \max_{u} \left\{ r(x, u) + V'(x) \, \mu(x, u) + \tfrac{1}{2} \sigma^2(x, u) V''(x) \right\}`,
    ],
    [
      "nkpc",
      "New Keynesian Phillips curve",
      "nkpc inflation",
      r`\pi_t = \beta \, \mathbb{E}_t \pi_{t+1} + \kappa \tilde{y}_t`,
    ],
    [
      "dynamic-is",
      "Dynamic IS curve",
      "new keynesian output gap",
      r`\tilde{y}_t = \mathbb{E}_t \tilde{y}_{t+1} - \frac{1}{\sigma} \left( i_t - \mathbb{E}_t \pi_{t+1} - r^n_t \right)`,
    ],
    [
      "taylor-rule",
      "Taylor rule",
      "monetary policy interest rate",
      r`i_t = r^* + \pi_t + \phi_{\pi} (\pi_t - \pi^*) + \phi_y \tilde{y}_t`,
    ],
    [
      "dixit-stiglitz",
      "Dixit-Stiglitz aggregator",
      "monopolistic competition ces",
      r`Y = \left( \int_0^1 y(i)^{\frac{\varepsilon - 1}{\varepsilon}} \, di \right)^{\frac{\varepsilon}{\varepsilon - 1}}`,
    ],
    [
      "gravity",
      "Gravity equation",
      "trade",
      r`X_{ij} = G \, \frac{Y_i^{\beta_1} Y_j^{\beta_2}}{D_{ij}^{\beta_3}} \, \eta_{ij}`,
    ],
  ],
  "Probability and Asymptotics": [
    [
      "conditional-expectation",
      "Law of iterated expectations",
      "lie tower",
      r`\mathbb{E}[Y] = \mathbb{E}\big[ \mathbb{E}[Y \mid X] \big]`,
    ],
    [
      "total-variance",
      "Law of total variance",
      "decomposition",
      r`\operatorname{Var}(Y) = \mathbb{E}\big[ \operatorname{Var}(Y \mid X) \big] + \operatorname{Var}\big( \mathbb{E}[Y \mid X] \big)`,
    ],
    ["bayes", "Bayes' rule", "posterior prior", r`\Pr(\theta \mid y) = \frac{\Pr(y \mid \theta) \Pr(\theta)}{\Pr(y)}`],
    [
      "normal-density",
      "Normal density",
      "gaussian pdf",
      r`f(x) = \frac{1}{\sqrt{2 \pi \sigma^2}} \exp\left( -\frac{(x - \mu)^2}{2 \sigma^2} \right)`,
    ],
    [
      "lln",
      "Law of large numbers",
      "lln plim consistency",
      r`\frac{1}{n} \sum_{i=1}^{n} X_i \xrightarrow{p} \mathbb{E}[X_i]`,
    ],
    [
      "clt",
      "Central limit theorem",
      "clt asymptotic normality",
      r`\sqrt{n} \left( \bar{X}_n - \mu \right) \xrightarrow{d} \mathcal{N}(0, \sigma^2)`,
    ],
    [
      "delta-method",
      "Delta method",
      "asymptotic variance",
      r`\sqrt{n} \left( g(\hat{\theta}) - g(\theta) \right) \xrightarrow{d} \mathcal{N}\left( 0, \nabla g(\theta)' \, \Sigma \, \nabla g(\theta) \right)`,
    ],
    ["plim", "Probability limit", "plim consistency", r`\operatorname*{plim}_{n \to \infty} \hat{\theta}_n = \theta`],
    ["independence", "Independence symbol", "unconfoundedness perp", r`Y(1), Y(0) \perp\!\!\!\perp D \mid X`],
    [
      "iid",
      "i.i.d. errors",
      "independent identically distributed",
      r`\varepsilon_i \overset{iid}{\sim} \mathcal{N}(0, \sigma^2)`,
    ],
  ],
  Econometrics: [
    [
      "linear-model",
      "Linear regression model",
      "ols specification",
      r`y_i = x_i' \beta + \varepsilon_i, \qquad \mathbb{E}[\varepsilon_i \mid x_i] = 0`,
    ],
    ["ols", "OLS estimator", "least squares", r`\hat{\beta}_{OLS} = (X'X)^{-1} X'y`],
    [
      "ols-asymptotic",
      "OLS asymptotic distribution",
      "sandwich variance",
      r`\sqrt{n} (\hat{\beta} - \beta) \xrightarrow{d} \mathcal{N}\left( 0, \; Q^{-1} \Omega Q^{-1} \right), \quad Q = \mathbb{E}[x_i x_i'], \; \Omega = \mathbb{E}[\varepsilon_i^2 x_i x_i']`,
    ],
    [
      "robust-se",
      "Heteroskedasticity-robust variance",
      "white huber eicker sandwich standard errors",
      r`\hat{V} = (X'X)^{-1} \left( \sum_{i=1}^{n} \hat{\varepsilon}_i^2 x_i x_i' \right) (X'X)^{-1}`,
    ],
    [
      "cluster-se",
      "Cluster-robust variance",
      "clustered standard errors",
      r`\hat{V} = (X'X)^{-1} \left( \sum_{g=1}^{G} X_g' \hat{\varepsilon}_g \hat{\varepsilon}_g' X_g \right) (X'X)^{-1}`,
    ],
    [
      "gls",
      "GLS estimator",
      "generalized least squares",
      r`\hat{\beta}_{GLS} = (X' \Omega^{-1} X)^{-1} X' \Omega^{-1} y`,
    ],
    [
      "fwl",
      "Frisch-Waugh-Lovell",
      "fwl partialling out",
      r`\hat{\beta}_1 = (X_1' M_2 X_1)^{-1} X_1' M_2 y, \qquad M_2 = I - X_2 (X_2' X_2)^{-1} X_2'`,
    ],
    [
      "ovb",
      "Omitted variable bias",
      "ovb endogeneity",
      r`\operatorname{plim} \hat{\beta}_1 = \beta_1 + \beta_2 \, \frac{\operatorname{Cov}(x_1, x_2)}{\operatorname{Var}(x_1)}`,
    ],
    ["iv", "IV estimator", "instrumental variables", r`\hat{\beta}_{IV} = (Z'X)^{-1} Z'y`],
    [
      "2sls",
      "2SLS estimator",
      "two stage least squares tsls instrumental",
      r`\hat{\beta}_{2SLS} = (X' P_Z X)^{-1} X' P_Z y, \qquad P_Z = Z (Z'Z)^{-1} Z'`,
    ],
    [
      "2sls-stages",
      "2SLS stages",
      "first stage second stage",
      r`\begin{aligned}
D_i &= \pi_0 + \pi_1 Z_i + X_i' \gamma + v_i \\
Y_i &= \beta_0 + \beta_1 \hat{D}_i + X_i' \delta + \varepsilon_i
\end{aligned}`,
    ],
    [
      "gmm",
      "GMM estimator",
      "generalized method of moments",
      r`\hat{\theta}_{GMM} = \operatorname*{arg\,min}_{\theta \in \Theta} \; \bar{g}_n(\theta)' \, W_n \, \bar{g}_n(\theta), \qquad \bar{g}_n(\theta) = \frac{1}{n} \sum_{i=1}^{n} g(w_i, \theta)`,
    ],
    [
      "j-test",
      "Hansen J statistic",
      "overidentification sargan",
      r`J = n \, \bar{g}_n(\hat{\theta})' \, \hat{S}^{-1} \bar{g}_n(\hat{\theta}) \xrightarrow{d} \chi^2_{q - p}`,
    ],
    [
      "mle",
      "Maximum likelihood estimator",
      "mle log likelihood",
      r`\hat{\theta}_{MLE} = \operatorname*{arg\,max}_{\theta \in \Theta} \sum_{i=1}^{n} \ln f(y_i \mid x_i; \theta)`,
    ],
    ["logit", "Logit model", "binary choice", r`\Pr(y_i = 1 \mid x_i) = \frac{\exp(x_i' \beta)}{1 + \exp(x_i' \beta)}`],
    ["probit", "Probit model", "binary choice", r`\Pr(y_i = 1 \mid x_i) = \Phi(x_i' \beta)`],
    [
      "tobit",
      "Tobit model",
      "censored",
      r`y_i = \max \{ 0, \; x_i' \beta + \varepsilon_i \}, \qquad \varepsilon_i \sim \mathcal{N}(0, \sigma^2)`,
    ],
    [
      "quantile-regression",
      "Quantile regression",
      "check function",
      r`\hat{\beta}(\tau) = \operatorname*{arg\,min}_{\beta} \sum_{i=1}^{n} \rho_{\tau}(y_i - x_i' \beta), \qquad \rho_{\tau}(u) = u \left( \tau - \mathbf{1}\{u < 0\} \right)`,
    ],
    [
      "lasso",
      "Lasso estimator",
      "regularization l1 machine learning",
      r`\hat{\beta}_{lasso} = \operatorname*{arg\,min}_{\beta} \left\{ \sum_{i=1}^{n} (y_i - x_i' \beta)^2 + \lambda \sum_{j=1}^{p} |\beta_j| \right\}`,
    ],
    ["ridge", "Ridge estimator", "regularization l2", r`\hat{\beta}_{ridge} = (X'X + \lambda I)^{-1} X'y`],
  ],
  "Causal Inference": [
    ["ate", "Average treatment effect", "ate potential outcomes", r`\tau_{ATE} = \mathbb{E}[Y_i(1) - Y_i(0)]`],
    [
      "att",
      "Average treatment effect on the treated",
      "att tot",
      r`\tau_{ATT} = \mathbb{E}[Y_i(1) - Y_i(0) \mid D_i = 1]`,
    ],
    [
      "selection-bias",
      "Selection bias decomposition",
      "naive difference in means",
      r`\mathbb{E}[Y \mid D=1] - \mathbb{E}[Y \mid D=0] = \tau_{ATT} + \big( \mathbb{E}[Y(0) \mid D=1] - \mathbb{E}[Y(0) \mid D=0] \big)`,
    ],
    [
      "late",
      "LATE / Wald estimand",
      "local average treatment effect compliers instrument",
      r`\tau_{LATE} = \frac{\mathbb{E}[Y \mid Z=1] - \mathbb{E}[Y \mid Z=0]}{\mathbb{E}[D \mid Z=1] - \mathbb{E}[D \mid Z=0]}`,
    ],
    [
      "did-2x2",
      "Difference-in-differences 2x2",
      "did diff in diff",
      r`\hat{\tau}_{DiD} = \left( \bar{Y}_{T,post} - \bar{Y}_{T,pre} \right) - \left( \bar{Y}_{C,post} - \bar{Y}_{C,pre} \right)`,
    ],
    [
      "twfe",
      "Two-way fixed effects DiD",
      "twfe did regression",
      r`Y_{it} = \alpha_i + \lambda_t + \beta D_{it} + X_{it}' \gamma + \varepsilon_{it}`,
    ],
    [
      "event-study",
      "Event study specification",
      "leads lags dynamic did pretrends",
      r`Y_{it} = \alpha_i + \lambda_t + \sum_{k \neq -1} \beta_k \, \mathbf{1}\{t - E_i = k\} + \varepsilon_{it}`,
    ],
    [
      "parallel-trends",
      "Parallel trends assumption",
      "did identification",
      r`\mathbb{E}[Y_{it}(0) - Y_{i,t-1}(0) \mid D_i = 1] = \mathbb{E}[Y_{it}(0) - Y_{i,t-1}(0) \mid D_i = 0]`,
    ],
    [
      "group-time-att",
      "Group-time ATT",
      "callaway santanna staggered adoption",
      r`ATT(g, t) = \mathbb{E}[Y_t(g) - Y_t(\infty) \mid G = g]`,
    ],
    [
      "sharp-rdd",
      "Sharp regression discontinuity",
      "rdd rd cutoff",
      r`\tau_{SRD} = \lim_{x \downarrow c} \mathbb{E}[Y \mid X = x] - \lim_{x \uparrow c} \mathbb{E}[Y \mid X = x]`,
    ],
    [
      "fuzzy-rdd",
      "Fuzzy regression discontinuity",
      "rdd rd cutoff",
      r`\tau_{FRD} = \frac{\lim_{x \downarrow c} \mathbb{E}[Y \mid X = x] - \lim_{x \uparrow c} \mathbb{E}[Y \mid X = x]}{\lim_{x \downarrow c} \mathbb{E}[D \mid X = x] - \lim_{x \uparrow c} \mathbb{E}[D \mid X = x]}`,
    ],
    [
      "ipw",
      "Inverse probability weighting",
      "ipw propensity score",
      r`\hat{\tau}_{IPW} = \frac{1}{n} \sum_{i=1}^{n} \left( \frac{D_i Y_i}{\hat{e}(X_i)} - \frac{(1 - D_i) Y_i}{1 - \hat{e}(X_i)} \right)`,
    ],
    [
      "aipw",
      "Doubly robust AIPW",
      "augmented inverse probability weighting",
      r`\hat{\tau}_{AIPW} = \frac{1}{n} \sum_{i=1}^{n} \left( \hat{\mu}_1(X_i) - \hat{\mu}_0(X_i) + \frac{D_i (Y_i - \hat{\mu}_1(X_i))}{\hat{e}(X_i)} - \frac{(1 - D_i)(Y_i - \hat{\mu}_0(X_i))}{1 - \hat{e}(X_i)} \right)`,
    ],
    [
      "synthetic-control",
      "Synthetic control",
      "abadie donor weights",
      r`\hat{\tau}_{1t} = Y_{1t} - \sum_{j=2}^{J+1} w_j^* Y_{jt}, \qquad w_j^* \ge 0, \; \sum_{j=2}^{J+1} w_j^* = 1`,
    ],
    ["shift-share", "Shift-share instrument", "bartik", r`Z_i = \sum_{k=1}^{K} s_{ik} \, g_k`],
  ],
  "Panel and Time Series": [
    [
      "fixed-effects",
      "Fixed effects within estimator",
      "panel demeaned",
      r`\hat{\beta}_{FE} = \left( \sum_{i,t} \ddot{x}_{it} \ddot{x}_{it}' \right)^{-1} \sum_{i,t} \ddot{x}_{it} \ddot{y}_{it}, \qquad \ddot{x}_{it} = x_{it} - \bar{x}_i`,
    ],
    [
      "first-difference",
      "First-difference model",
      "panel",
      r`\Delta y_{it} = \Delta x_{it}' \beta + \Delta \varepsilon_{it}`,
    ],
    [
      "dynamic-panel",
      "Dynamic panel model",
      "arellano bond lagged dependent",
      r`y_{it} = \rho y_{i,t-1} + x_{it}' \beta + \alpha_i + \varepsilon_{it}`,
    ],
    ["ar1", "AR(1) process", "autoregressive", r`y_t = c + \phi y_{t-1} + \varepsilon_t, \qquad |\phi| < 1`],
    [
      "arma",
      "ARMA(p,q) process",
      "autoregressive moving average",
      r`y_t = c + \sum_{i=1}^{p} \phi_i y_{t-i} + \varepsilon_t + \sum_{j=1}^{q} \theta_j \varepsilon_{t-j}`,
    ],
    [
      "var",
      "VAR(p)",
      "vector autoregression",
      r`y_t = c + A_1 y_{t-1} + \cdots + A_p y_{t-p} + u_t, \qquad u_t \sim (0, \Sigma_u)`,
    ],
    ["garch", "GARCH(1,1)", "volatility", r`\sigma_t^2 = \omega + \alpha \varepsilon_{t-1}^2 + \beta \sigma_{t-1}^2`],
    [
      "local-projection",
      "Local projection",
      "jorda impulse response irf",
      r`y_{t+h} = \alpha_h + \beta_h \, shock_t + \gamma_h' x_t + u_{t+h}, \qquad h = 0, 1, \dots, H`,
    ],
    [
      "adf",
      "Augmented Dickey-Fuller regression",
      "unit root stationarity",
      r`\Delta y_t = \alpha + \delta t + \gamma y_{t-1} + \sum_{i=1}^{p} \beta_i \Delta y_{t-i} + \varepsilon_t`,
    ],
    [
      "kalman",
      "Kalman filter update",
      "state space",
      r`\begin{aligned}
K_t &= P_{t|t-1} H' (H P_{t|t-1} H' + R)^{-1} \\
\hat{x}_{t|t} &= \hat{x}_{t|t-1} + K_t (y_t - H \hat{x}_{t|t-1}) \\
P_{t|t} &= (I - K_t H) P_{t|t-1}
\end{aligned}`,
    ],
  ],
  "Game Theory and Mechanism Design": [
    [
      "nash",
      "Nash equilibrium",
      "best response",
      r`u_i(s_i^*, s_{-i}^*) \ge u_i(s_i, s_{-i}^*) \quad \forall s_i \in S_i, \; \forall i`,
    ],
    [
      "best-response",
      "Best response correspondence",
      "br",
      r`BR_i(s_{-i}) = \operatorname*{arg\,max}_{s_i \in S_i} u_i(s_i, s_{-i})`,
    ],
    [
      "payoff-matrix",
      "2x2 payoff matrix",
      "normal form prisoners dilemma table",
      r`\begin{array}{c|cc}
 & L & R \\ \hline
U & (a_1, b_1) & (a_2, b_2) \\
D & (a_3, b_3) & (a_4, b_4)
\end{array}`,
    ],
    [
      "incentive-compatibility",
      "Incentive compatibility",
      "ic truthful mechanism",
      r`U_i(\theta_i, \theta_i) \ge U_i(\hat{\theta}_i, \theta_i) \quad \forall \theta_i, \hat{\theta}_i \in \Theta_i`,
    ],
    [
      "individual-rationality",
      "Individual rationality",
      "participation constraint ir",
      r`U_i(\theta_i, \theta_i) \ge \underline{U}_i \quad \forall \theta_i \in \Theta_i`,
    ],
    ["virtual-value", "Myerson virtual value", "optimal auction", r`\psi(v) = v - \frac{1 - F(v)}{f(v)}`],
    [
      "first-price-bid",
      "First-price auction bid",
      "symmetric equilibrium",
      r`b(v) = v - \frac{\int_{\underline{v}}^{v} F(x)^{N-1} \, dx}{F(v)^{N-1}}`,
    ],
  ],
  Finance: [
    [
      "sdf-pricing",
      "Stochastic discount factor pricing",
      "sdf asset pricing kernel",
      r`p_t = \mathbb{E}_t [ m_{t+1} x_{t+1} ]`,
    ],
    [
      "capm",
      "CAPM",
      "beta expected return",
      r`\mathbb{E}[R_i] - R_f = \beta_i \left( \mathbb{E}[R_m] - R_f \right), \qquad \beta_i = \frac{\operatorname{Cov}(R_i, R_m)}{\operatorname{Var}(R_m)}`,
    ],
    [
      "fama-french",
      "Fama-French three factor",
      "smb hml",
      r`R_{it} - R_{ft} = \alpha_i + \beta_i (R_{mt} - R_{ft}) + s_i \, SMB_t + h_i \, HML_t + \varepsilon_{it}`,
    ],
    ["present-value", "Net present value", "npv discounting", r`NPV = \sum_{t=0}^{T} \frac{CF_t}{(1+r)^t}`],
    [
      "sharpe",
      "Sharpe ratio",
      "risk adjusted return",
      r`S = \frac{\mathbb{E}[R_p - R_f]}{\sqrt{\operatorname{Var}(R_p - R_f)}}`,
    ],
    [
      "black-scholes",
      "Black-Scholes call price",
      "option pricing",
      r`C = S_0 \Phi(d_1) - K e^{-rT} \Phi(d_2), \quad d_1 = \frac{\ln(S_0 / K) + (r + \sigma^2/2) T}{\sigma \sqrt{T}}, \; d_2 = d_1 - \sigma \sqrt{T}`,
    ],
  ],
  "Inequality and Welfare": [
    ["gini", "Gini coefficient", "inequality", r`G = \frac{\sum_{i=1}^{n} \sum_{j=1}^{n} |y_i - y_j|}{2 n^2 \bar{y}}`],
    [
      "theil",
      "Theil index",
      "inequality entropy",
      r`T = \frac{1}{n} \sum_{i=1}^{n} \frac{y_i}{\bar{y}} \ln \frac{y_i}{\bar{y}}`,
    ],
    [
      "atkinson",
      "Atkinson index",
      "inequality aversion",
      r`A_{\varepsilon} = 1 - \frac{1}{\bar{y}} \left( \frac{1}{n} \sum_{i=1}^{n} y_i^{1-\varepsilon} \right)^{\frac{1}{1-\varepsilon}}, \quad \varepsilon \neq 1`,
    ],
    [
      "oaxaca-blinder",
      "Oaxaca-Blinder decomposition",
      "wage gap",
      r`\bar{y}_A - \bar{y}_B = (\bar{X}_A - \bar{X}_B)' \hat{\beta}_B + \bar{X}_A' (\hat{\beta}_A - \hat{\beta}_B)`,
    ],
    [
      "mincer",
      "Mincer earnings equation",
      "returns to schooling labor wage",
      r`\ln w_i = \alpha + \rho S_i + \beta_1 X_i + \beta_2 X_i^2 + \varepsilon_i`,
    ],
    ["social-welfare", "Utilitarian social welfare", "swf weights", r`W = \sum_{i=1}^{N} \omega_i \, u_i(c_i)`],
  ],
};

export const categories = Object.keys(library);

export const snippets: Snippet[] = Object.entries(library).flatMap(([category, entries]) =>
  entries.map(([id, title, keywords, tex]) => ({ id, title, category, keywords: keywords.split(" "), tex })),
);
