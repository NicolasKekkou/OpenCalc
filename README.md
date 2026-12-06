# OpenCalc
> **Your calculator, open by design.**

[![Status: Pre-Alpha](https://img.shields.io/badge/Status-Pre--Alpha-orange?style=flat-square)](#status)
[![Software License: MIT](https://img.shields.io/badge/Software%20License-MIT-blue?style=flat-square)](#license)
[![Hardware License: CERN-OHL-P v2](https://img.shields.io/badge/Hardware%20License-CERN--OHL--P%20v2-green?style=flat-square)](#license)

OpenCalc is being developed to bridge the gap in the market between low-functionality, closed-firmware cheap graphing calculators and expensive, vendor-locked premium ones. We are building the open middle: an affordable, highly capable calculator that you actually own.

## About
Calculators went two ways: the budget brick and the walled garden. OpenCalc is a third option. We are building a graphing calculator for people who would rather understand their tools than rent them. 

By pairing a **Rust-based operating system** and **on-device AI** with **open hardware**, Python scripting, and community extensions, OpenCalc is designed to be read, modified, and replaced from the bootloader to the keypad logic.

## Features
* **Rust Operating System:** Small, fast, and memory-safe from the bootloader up. Modern foundations without the bloat of a general-purpose OS.
* **Camera + Local AI:** A built-in camera reads equations in front of you, and on-device AI solves them locally. Your homework never leaves the machine, with no cloud calls and no accounts.
* **Community Extensions:** Build new functions, apps, and quirks with the `opencalc-make` compiler. Package it once, share it with the community.
* **UNIX-style Shell + Python:** Drop into a familiar shell and script with Python. Automate plots, build physics models, or poke around the internals.
* **Zero-Toolchain Flashing:** (Planned) A browser-based flasher for easy setup and recovery.
* **Remote Updates:** (Planned) SSH support for firmware updates and device management without reaching for a cable.

## Open Hardware
**One OS. More than one brain.** 

OpenCalc's bootloader targets multiple architectures, aiming to provide schematics for each processor option so you can choose the chipset that fits your budget, region, or curiosity:
* **RISC-V:** Open instruction set, no licensing gatekeepers.
* **ARM:** Mature ecosystem, affordable chips.
* **Xtensa:** Compact, efficient, connected.

## Roadmap
OpenCalc is built step-by-step, entirely in public. Here is the honest order of things:

* **Phase 01: Foundation (In Progress)**
  * Rust OS core
  * Bootloader: RISC-V, ARM, Xtensa
  * `opencalc-make` compiler
* **Phase 02: Interface (Next)**
  * On-device GUI
  * Browser flashing app
* **Phase 03: Hardware (Next)**
  * PCB design
  * Casing design
  * Per-processor schematics
* **Phase 04: Reach (Later)**
  * SSH remote updates
  * Broader processor support

## Status
**Pre-Alpha / Active Development.**
The software and hardware are in active development. Features and interfaces are subject to change. Watch this repository for milestones.

## Contributing
Star the repo, open an issue, or bring a chipset nobody thought of yet. This project gets better in public.
* **Software:** Read the source, fork the firmware, submit a PR.
* **Hardware:** Help design a case or review PCB layouts.
* **Documentation:** Help us keep the schematics and docs clear.

## License
OpenCalc is an early-stage open-source project by Kekkos Technologies. 
* **Software:** [MIT License](LICENSE) (Permissive)
* **Hardware:** [CERN Open Hardware Licence Version 2 - Permissive](LICENSE-HARDWARE)

## Maintainers
* **[Nicolas Kekkou](https://github.com/NicolasKekkou)** - Creator & Lead Developer

---
*No walled garden. No lock-in. Just open hardware.*
