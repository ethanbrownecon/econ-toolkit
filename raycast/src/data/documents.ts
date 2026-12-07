// Whole-document layouts. `npm test` compiles each one with pdflatex when it is installed.

export type Layout = {
  id: string;
  title: string;
  keywords: string[];
  tex: string;
};

export const layoutCategory = "Document Layouts";

export const layouts: Layout[] = [
  {
    id: "paper-layout",
    title: "Research paper layout",
    keywords: "document template article start new preamble".split(" "),
    // regressions.tex is the file written by the "Regression table to LaTeX" code snippet.
    tex: String.raw`\documentclass[12pt]{article}
\usepackage[margin=1in]{geometry}
\usepackage{amsmath,amssymb,booktabs,graphicx}
\usepackage[hidelinks]{hyperref}

\title{Paper Title}
\author{Your Name}
\date{\today}

\begin{document}
\maketitle

\begin{abstract}
State the question, the method and the main finding.
\end{abstract}

\noindent\textbf{JEL codes:} 

\section{Introduction}

\section{Model}
We estimate the following model:

\section{Results}
\begin{table}[ht]
  \centering
  \caption{Regression estimates}
  \IfFileExists{regressions.tex}{\input{regressions.tex}}{Run your code to create the table.}
\end{table}

\section{Conclusion}

\end{document}
`,
  },
  {
    id: "slides-layout",
    title: "Beamer slides layout",
    keywords: "document template presentation talk seminar".split(" "),
    tex: String.raw`\documentclass[aspectratio=169]{beamer}
\usepackage{amsmath,amssymb,booktabs}

\title{Talk Title}
\author{Your Name}
\date{\today}

\begin{document}

\begin{frame}
  \titlepage
\end{frame}

\begin{frame}{Question}
  \begin{itemize}
    \item What do we ask, and why does it matter?
  \end{itemize}
\end{frame}

\begin{frame}{Model}

\end{frame}

\begin{frame}{Results}

\end{frame}

\end{document}
`,
  },
];
