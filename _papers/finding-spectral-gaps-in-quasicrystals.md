---
# Generated from _data/all_publications.yml – do not edit this block. A summary can be written below it.
title: Finding spectral gaps in quasicrystals
type: article
authors:
  - given: Paul
    family: Hege
  - given: Massimo
    family: Moscolari
  - given: Stefan
    family: Teufel
year: 2022
pub_year: 2022
venue: Phys. Rev. B 106, 155140 (2022)
journal: Phys. Rev. B
volume: '106'
pages: '155140'
doi: 10.1103/PhysRevB.106.155140
arxiv: '2205.10622'
arxiv_date: '2022-05-21'
arxiv_authors:
  - Hege, Paul
  - Moscolari, Massimo
  - Teufel, Stefan
description: We present an algorithm for reliably and systematically proving the existence of spectral gaps in Hamiltonians with quasicrystalline order, based on …
abstract: We present an algorithm for reliably and systematically proving the existence of spectral gaps in Hamiltonians with quasicrystalline order, based on numerical calculations on finite domains. We apply this algorithm to prove that the Hofstadter model on the Ammann-Beenker tiling of the plane has spectral gaps at certain energies, and we are able to prove the existence of a spectral gap where previous numerical results were inconclusive. Our algorithm is applicable to more general systems with finite local complexity and eventually finds all gaps, circumventing an earlier no-go theorem regarding the computability of spectral gaps for general Hamiltonians.
abstract_text: We present an algorithm for reliably and systematically proving the existence of spectral gaps in Hamiltonians with quasicrystalline order, based on numerical calculations on finite domains. We apply this algorithm to prove that the Hofstadter model on the Ammann-Beenker tiling of the plane has spectral gaps at certain energies, and we are able to prove the existence of a spectral gap where previous numerical results were inconclusive. Our algorithm is applicable to more general systems with finite local complexity and eventually finds all gaps, circumventing an earlier no-go theorem regarding the computability of spectral gaps for general Hamiltonians.
abstract_html: We present an algorithm for reliably and systematically proving the existence of spectral gaps in Hamiltonians with quasicrystalline order, based on numerical calculations on finite domains. We apply this algorithm to prove that the Hofstadter model on the Ammann-Beenker tiling of the plane has spectral gaps at certain energies, and we are able to prove the existence of a spectral gap where previous numerical results were inconclusive. Our algorithm is applicable to more general systems with finite local complexity and eventually finds all gaps, circumventing an earlier no-go theorem regarding the computability of spectral gaps for general Hamiltonians.
related:
  - computing-the-spectrum-and-pseudospectrum-of-infinite-volume-operators-from-local-patches
  - construction-and-validation-of-a-rigorous-surface-hopping-algorithm-for-conical-crossings
bibtex: |-
  @article{hege2022finding,
    author = {Hege, Paul and Moscolari, Massimo and Teufel, Stefan},
    title = {{Finding spectral gaps in quasicrystals}},
    journal = {Phys. Rev. B},
    volume = {106},
    pages = {155140},
    year = {2022},
    doi = {10.1103/PhysRevB.106.155140},
    eprint = {2205.10622},
    archivePrefix = {arXiv}
  }
math:
  - tex: \(H\)
    html: <math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>H</mi></mrow><annotation encoding="application/x-tex">H</annotation></semantics></math>
  - tex: \(\mathbb{R}^d\)
    html: <math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msup><mi mathvariant="normal">ℝ</mi><mi>d</mi></msup></mrow><annotation encoding="application/x-tex">\mathbb{R}^d</annotation></semantics></math>
  - tex: \(L\)
    html: <math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>L</mi></mrow><annotation encoding="application/x-tex">L</annotation></semantics></math>
  - tex: \(\lambda\)
    html: <math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>λ</mi></mrow><annotation encoding="application/x-tex">\lambda</annotation></semantics></math>
  - tex: \(\varepsilon\)
    html: <math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>ε</mi></mrow><annotation encoding="application/x-tex">\varepsilon</annotation></semantics></math>
  - tex: \[\sigma(H)\cap(\lambda-\varepsilon,\lambda+\varepsilon)=\emptyset\]
    html: <span class="formula"><math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><semantics><mrow><mi>σ</mi><mo stretchy="false">(</mo><mi>H</mi><mo stretchy="false">)</mo><mo>∩</mo><mo stretchy="false">(</mo><mi>λ</mi><mo>−</mo><mi>ε</mi><mo separator="true">,</mo><mi>λ</mi><mo>+</mo><mi>ε</mi><mo stretchy="false">)</mo><mo>=</mo><mi mathvariant="normal">∅</mi></mrow><annotation encoding="application/x-tex">\sigma(H)\cap(\lambda-\varepsilon,\lambda+\varepsilon)=\emptyset</annotation></semantics></math></span>
  - tex: \(p_xp_y\)
    html: <math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>p</mi><mi>x</mi></msub><msub><mi>p</mi><mi>y</mi></msub></mrow><annotation encoding="application/x-tex">p_xp_y</annotation></semantics></math>
  - tex: \(L=50\)
    html: <math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>L</mi><mo>=</mo><mn>50</mn></mrow><annotation encoding="application/x-tex">L=50</annotation></semantics></math>
  - tex: \(L=100\)
    html: <math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>L</mi><mo>=</mo><mn>100</mn></mrow><annotation encoding="application/x-tex">L=100</annotation></semantics></math>
---
## In context

Quasicrystals are ordered but never repeat periodically. The standard theory of electrons in crystals relies on periodicity, so it does not apply. Whether electrons can have a given energy, or whether that energy lies in a gap, is usually judged from computer calculations on finite pieces.

Such calculations can mislead. Cutting out a piece creates edges, and edges can carry states at energies that are forbidden in the infinite material. Before this work there was no precise rule for telling such edge states from genuine ones. A known theorem even says that no algorithm can compute spectral gaps for completely general infinite systems.

This paper shows that quasicrystals are not that general. Up to any given size, they contain only finitely many different local patterns. If the calculation passes a precise test on every pattern, the gap is proven for the infinite system. The method confirmed a small gap in a model of a topological superconductor, where earlier numerical results had been inconclusive. It also confirmed gaps at many points of the quasicrystal version of the Hofstadter butterfly. A [later paper by the same authors](/publications/computing-the-spectrum-and-pseudospectrum-of-infinite-volume-operators-from-local-patches/) develops the approach into a general method for computing spectra with error bounds.

## Assumptions and main results

**Setting.** A bounded self-adjoint Hamiltonian $$H$$ on a countable set of points in $$\mathbb{R}^d$$ without arbitrarily large holes.

**Assumptions**

- For the general criterion (Theorem 1), nothing further.
- For the numerical test, $$H$$ has finite hopping range and finite local complexity: at each size $$L$$, only finitely many different local patches occur.

**Main results**

1. **Finite-size criterion (Theorem 1).** Consider approximate eigenfunctions on boxes of some fixed size $$L$$, with energy $$\lambda$$ and error $$\varepsilon$$. Suppose each has less than a certain fixed share of its weight in the central part of its box. Then the infinite system has no spectrum near $$\lambda$$:

   $$\sigma(H)\cap(\lambda-\varepsilon,\lambda+\varepsilon)=\emptyset$$
2. **Numerical test (Proposition 1).** The criterion follows from a norm bound that is checked with sparse matrices, one for each local patch. For the Ammann–Beenker tiling the number of patches grows only quadratically in $$L$$, and the paper gives an algorithm to list them.
3. **Topological superconductor ($$p_xp_y$$ model) on the Ammann–Beenker tiling.** A second, small gap near energy 0.804 exists in the infinite system.
4. **Hofstadter model on the same tiling.** Of 187 candidate points (pairs of magnetic field and energy), 44 were proven to lie in a gap with $$L=50$$ and 49 with $$L=100$$. The larger size required checking 60,601 patches.
5. **All gaps are found eventually (Appendix D).** Every energy outside the spectrum is detected once $$L$$ is large enough. Combined with known upper bounds on the distance to the spectrum, this locates the gap edges with controlled error.

**Limits and open points**

- The test is one-sided at fixed $$L$$: if it fails, the energy may still lie in a gap.
- The paper does not discuss rounding errors in the numerical computations.
- The detailed proof of the computability statement (Theorem 3 in Appendix D) was deferred to a later publication. It is now given by Theorem 11 of [Computing the spectrum and pseudospectrum of infinite-volume operators from local patches](/publications/computing-the-spectrum-and-pseudospectrum-of-infinite-volume-operators-from-local-patches/).

Theorem numbers refer to the published version.
