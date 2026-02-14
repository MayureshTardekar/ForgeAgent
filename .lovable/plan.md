

# SRS LaTeX Document Formatting Overhaul

## Changes Overview

### 1. Font: Switch to Times New Roman
- Replace `\usepackage{lmodern}` with `\usepackage{mathptmx}` (Times New Roman equivalent for LaTeX)

### 2. Chapter Heading Pages (Title-Only Pages)
Each chapter (Introduction, Overall Description, Specific Requirements, etc.) will get its own dedicated page with:
- Only the chapter title centered on the page (no content)
- Font size ~18pt, bold
- Content begins on the following page

This will be done by redefining the `\chapter` command using `titlesec` to:
- Start a new page
- Center the title vertically and horizontally
- Use `\Huge` (~18pt) bold text
- Force a page break after the title before any content

### 3. Table Formatting Fixes
- Ensure all tables fit within page margins using `tabularx` with `X` columns for long text
- Add consistent padding with `\renewcommand{\arraystretch}{1.3}`
- Fix any tables that overflow by adjusting column widths
- Use `\small` font size inside tables where needed to prevent overflow

## Technical Details

### Font Change (Line 7)
Replace:
```latex
\usepackage{lmodern}
```
With:
```latex
\usepackage{mathptmx}
```

### Chapter Title Page Format (Lines 54-55)
Replace the current `\titleformat` with a custom format that:
- Creates a blank page with only the chapter name
- Centers it both vertically and horizontally
- Uses `\Huge\bfseries` (~18pt bold)
- Adds `\clearpage` after the title automatically

Implementation approach:
```latex
\titleformat{\chapter}[display]
  {\cleardoublepage\vspace*{\fill}\centering\normalfont\Huge\bfseries}
  {}{0pt}{}[\vspace*{\fill}\newpage]
```

This makes every `\chapter{Introduction}` render as a full centered title page, then content starts on the next page.

### Table Improvements
- Add `\renewcommand{\arraystretch}{1.3}` globally for row padding
- Wrap wide tables in `\small` or `\footnotesize` where needed
- Ensure `tabularx` uses full `\textwidth` with flexible `X` columns

### Files Modified
- `docs/SRS.tex` -- formatting changes only, no content changes
