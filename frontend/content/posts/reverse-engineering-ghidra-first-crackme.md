---
title: Reverse engineering for beginners: your first crackme in Ghidra
description: What reverse engineering is, where the legal lines sit in the EU, and a first static analysis workflow in Ghidra: strings, cross-references, the decompiler and packed binaries.
author: Milchiș Cătălin-Marian
date: 2026-12-24
category: Reverse Engineering
tags: Beginner, Reverse Engineering, Ghidra, CTF
cover: /images/articles/ghidra-crackme-decompiler.webp
coverAlt: Ghidra analysing a small ELF crackme, with the ELF header in the listing on the left and the decompiled flag-checking function on the right
coverPosition: 70% 30%
coverCredit: Philipnelson99, cropped
coverSource: https://commons.wikimedia.org/wiki/File:Ghidra-disassembly,March_2019.png
coverLicense: CC BY-SA 4.0
coverLicenseUrl: https://creativecommons.org/licenses/by-sa/4.0/
---
A compiled program has lost its source code, its comments and most of its names. Reverse engineering is the work of getting the behaviour back: what the program reads, what it decides, and what it writes.

This article covers the vocabulary, the legal boundaries for practice in the EU, and a first static workflow in Ghidra on a crackme, the small puzzle binaries built for exactly this kind of learning.

## What you are actually recovering

A compiler turns readable source into machine instructions for one processor. Variable names, types, structure layouts and comments usually disappear. What survives is code, data, imported library calls, and any text the program prints.

Two approaches work together:

| Approach | What it means | Typical tools |
| :--- | :--- | :--- |
| Static analysis | Reading the binary without running it | Ghidra, `strings`, `file`, a hex viewer |
| Dynamic analysis | Running it and watching what it does | gdb, x64dbg, `strace`, `ltrace` |

Beginners usually start static. Nothing executes, so the risk is low, and the decompiler gives you a C-like view that is much easier to read than raw assembly.

## Where the legal lines sit

Reverse engineering is a normal engineering and security activity, but it touches copyright. In the EU, Directive 2009/24/EC on the legal protection of computer programs sets the baseline:

- **Article 5(3)** lets a person with the right to use a program observe, study or test how it works, while doing things they are already entitled to do, such as running it.
- **Article 6** permits decompilation only when it is indispensable to achieve interoperability with an independently created program, limited to the parts needed, and the information cannot be reused for other goals.

That is narrower than "anything I bought is fair game", and licence terms, trade secret law and national rules still apply. This is not legal advice. For learning, avoid the question entirely: practise on crackmes, CTF challenges and programs you compiled yourself.

## Set up a lab first

Treat every unknown binary as hostile, even a beginner crackme. Work inside a virtual machine with a snapshot you can roll back, keep shared folders off, and do not run a sample on your host.

The same caution applies to tools that only "look" at a file. The UPX documentation states that packing, unpacking, testing or listing a file requires the same security considerations as executing it.

## Ghidra in ten minutes

[Ghidra](https://github.com/NationalSecurityAgency/ghidra) is a free reverse engineering framework maintained by the NSA Research Directorate. It disassembles, decompiles, graphs and scripts binaries for many processors, on Windows, macOS and Linux.

Installation, per the project README:

1. Install the 64-bit JDK version the README lists (JDK 25 at the time of writing).
2. Download the release zip from the GitHub releases page, not the "Source Code" archive.
3. Extract it and run `ghidraRun` (`ghidraRun.bat` on Windows).

Then create a project with `Ctrl+N`, import the binary with `I`, and open it in the CodeBrowser. Ghidra offers to analyse the program on first open. Accept the defaults.

The panes you will use first:

- **Program Trees** lists the sections, such as `.text` for code and `.rodata` for constant data.
- **Symbol Tree** lists functions, imports and exports.
- **Listing** shows the disassembly with addresses and raw bytes.
- **Decompile** shows Ghidra's C-like reconstruction of the selected function.

The cover image of this article is exactly that layout: the ELF header of a small crackme in the listing, and the flag-checking function in the decompiler.

## Read the decompiler like a draft

Names in a stripped binary are generated from addresses. `FUN_0040060c` is the function at that address, `DAT_00601080` is a piece of global data, `LAB_004006f6` is a jump target, and `uVar1` or `local_18` are variables Ghidra inferred. None of them mean anything yet.

Your job is to give them meaning as you learn it:

- Press `L` on a function or variable to rename it.
- Press `Ctrl+L` on a variable to change its type, which often cleans up casts across the whole function.
- Press `G` to jump to an address.

Renaming feels slow. It is the step that turns a wall of `uVar3` into something you can reason about, and every later function gets easier because the names propagate.

## A first workflow: start from the strings

Crackmes and many real programs print something when you succeed or fail. That text is your entry point.

1. Open **Search > For Strings** and look for messages such as "Try again", "Correct" or a flag prompt.
2. Select the string, right-click, and choose **References > Show References to**. Each reference is a place in the code that uses it.
3. Jump to the function that prints the success message and read it in the decompiler.
4. Work backwards from the success branch: which comparison decides it, what is being compared, and where that data came from.

In the crackme on the cover, the function writes a welcome message, reads up to `0x2c` bytes of input into a global buffer, runs a loop that transforms bytes in memory, and then compares the input byte by byte against a table. A mismatch prints "Try again" and exits; reaching the end prints the success message. You do not need to understand every instruction. You need the comparison, the table, and the transformation applied before it.

That is the general shape of most beginner challenges: input, transformation, comparison. Find the comparison first.

## When the code looks like noise: packers

Sometimes the import table is nearly empty, the strings are gibberish, and the code section is tiny. The program may be packed: compressed or encrypted, with a small stub that restores the real code at run time.

UPX is the most common packer you will meet in training material. It is a legitimate open-source executable compressor, and its own tool can reverse it:

```bash
upx -d packed_sample -o unpacked_sample
```

Run it inside the lab VM, then load the unpacked file into a new Ghidra program. If `upx -d` refuses, the headers may have been modified on purpose, which is common in malware. That is the point where dynamic analysis takes over: run the sample under a debugger, let the stub unpack the code in memory, and dump it.

## Where to practise

- [crackmes.one](https://crackmes.one/) hosts thousands of crackmes with community write-ups. Downloads are password-protected, and the site publishes the password.
- [Reverse Engineering for Beginners](https://beginners.re/) by Dennis Yurichev is a free book that teaches assembly by comparing compiled output with the source.
- [challenges.re](https://challenges.re/) collects the exercises that accompany that book.
- CTF competitions have a "rev" category. My next article, [CTFs for beginners](/posts/ctf-beginners-ai-assisted-testing), covers how to start.

Compile a few small C programs yourself, with and without optimisation, and open them in Ghidra. Comparing the decompiler output with source you wrote is the fastest way to learn what compilers do to code.

## Sources

1. [Ghidra on GitHub](https://github.com/NationalSecurityAgency/ghidra), for the project description, supported platforms and installation steps.
2. [Ghidra cheat sheet](https://github.com/NationalSecurityAgency/ghidra/blob/master/GhidraDocs/CheatSheet.html), for the key bindings used above.
3. [Directive 2009/24/EC on the legal protection of computer programs](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32009L0024), Articles 5 and 6.
4. [UPX on GitHub](https://github.com/upx/upx), for what UPX does and its security note on handling untrusted files.
5. [Reverse Engineering for Beginners](https://beginners.re/), Dennis Yurichev.
