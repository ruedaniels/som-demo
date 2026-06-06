# Self-Organizing Map

An interactive self-organizing map (SOM) built from scratch using Vite and the Canvas API. A 2D grid of neurons organizes itself in real time to represent a three-colour input space — pink, lavender, and teal — demonstrating unsupervised learning and topology preservation.

![Self-Organizing Map](public/screenshots/demo.png)

## What is a Self-Organizing Map?

The self-organizing map, introduced by Teuvo Kohonen in 1982, is an unsupervised neural network that learns a low-dimensional representation of high-dimensional input data while preserving its topological structure. It models how the brain's sensory cortex spatially maps input — adjacent neurons on the cortical surface respond to similar stimuli.

The SOM consists of a 2D grid of neurons, each holding a weight vector **w** of the same dimensionality as the input. Training proceeds iteratively:

1. A random input sample **x** is drawn from the dataset
2. The Best Matching Unit (BMU) — the neuron whose weight vector is closest to **x** — is identified
3. The BMU and its neighbours update their weights toward **x**

The weight update rule is:

**w(t+1) = w(t) + η(t) · h(d, t) · (x − w(t))**

Where η(t) is the learning rate decaying over time, and h(d, t) is the neighbourhood function — a Gaussian centred on the BMU that falls off with grid distance d:

**h(d, t) = exp(−d² / 2σ(t)²)**

Both η(t) and σ(t) decay exponentially, so early training organises the global topology and later training fine-tunes local structure.

## Features

- 12×12 SOM grid rendered live on HTML5 Canvas
- Input space visualised as a colour triangle — pink, lavender, and teal at the corners
- Training samples plotted inside the triangle by proximity to each colour pole
- Neighbourhood radius and learning rate displayed in real time as they decay
- Interactive sliders for grid size, learning rate η, and training speed
- Pause and resume training at any point
- Reset reinitialises weights and generates fresh training data

## Install

```bash
git clone https://github.com/ruedaniels/som-demo.git
cd som-demo
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

## How to Use

- **Watch** — the grid organises from random noise into smooth colour regions automatically
- **Grid size** — larger grids produce finer topology but train slower
- **Learning rate η** — higher values move weights faster but risk instability
- **Training speed** — controls how many training steps run per animation frame
- **Pause** — freeze training to inspect the current state of the grid
- **Reset** — reinitialise everything and start fresh

## How It Works

On each training step, one input sample is selected at random. The BMU is found by computing Euclidean distance between the input and every neuron's weight vector. The BMU and all neurons within the current neighbourhood radius update:

for each neuron n at grid distance d from BMU:
influence = exp(−d² / 2σ²)
w_n += η · influence · (x − w_n)

Learning rate and neighbourhood decay each epoch:

η(t) = η₀ · exp(−t / T)
σ(t) = σ₀ · exp(−t / T)

Where T is the total training duration and t is the current epoch.

## Simplifications

- 3-dimensional input space (RGB) rather than high-dimensional data
- Euclidean distance for BMU search — no approximate nearest-neighbour indexing
- Euler decay rather than exact schedule tuning
- No quantization error or topographic error metrics computed

## Known Limitations

- BMU search is O(n²) in grid size — large grids slow down significantly
- No convergence guarantee — training stops by epoch count, not error threshold
- Topology may fold if learning rate is set too high early in training

## Tech Stack

- Vite
- Vanilla JavaScript
- HTML5 Canvas API

## References

- Kohonen, T. (1982). Self-organized formation of topologically correct feature maps. *Biological Cybernetics*, 43(1), 59–69.
- Kohonen, T. (2001). *Self-Organizing Maps* (3rd ed.). Springer.
- Dayan, P., & Abbott, L.F. (2001). *Theoretical Neuroscience*. MIT Press.
