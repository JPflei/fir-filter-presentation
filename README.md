# ECE 5500 — FIR filter design with equality constraints

An interactive presentation website for Jacob Pfleiderer's Topic 18 project.

## Run

Open `index.html` directly in a modern browser, or run `python3 -m http.server 8000` in this directory and visit http://localhost:8000.

No build tools, third-party scripts, or package installation are required.

## Host on GitHub Pages

Create the repository `fir-filter-presentation`, upload these files to its default branch, then open **Settings → Pages → Build and deployment**. Select **Deploy from a branch**, the default branch, and **/(root)**. Save. GitHub will display the published URL when deployment completes.

## Mathematical conventions

- 21 symmetric taps, giving 11 independent cosine-basis coefficients.
- Passband edge: 0.2π rad/sample; stopband edge: 0.3π rad/sample. Frequencies on the plots and sliders are normalized to Nyquist (ω/π), so the edges appear at 0.2 and 0.3.
- A uniform 1,001-point grid spans [0, 1]; the open transition interval (0.2, 0.3) is excluded.
- Objective: J = 1/2 sum((B a - d)^2), using equal weight per included grid point.
- Equality constraints: A(0) = 1, A(f1) = 0, A(f2) = 0. Default chosen stopband frequencies are 0.50 and 0.75.
- L = J + lambda^T(C a - g). The block system is [B^T B, C^T; C, 0][a; lambda] = [B^T d; g].
- The chart displays signed zero-phase amplitude A, not absolute magnitude or dB. H(exp(j omega)) = exp(-j 10 omega) A(omega).
- Multipliers depend on the objective's scaling and frequency grid.

## Files

- `index.html`: presentation content and controls
- `style.css`: responsive presentation styling
- `app.js`: least-squares/KKT solver and SVG plot

The plots compare signed zero-phase responses and approximation errors. Stopband frequency sliders skip occupied values to keep the constraints distinct.
