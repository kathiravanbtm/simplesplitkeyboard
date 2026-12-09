# What handwired means

A handwired keyboard has no custom circuit board. You mount switches in a plate, then connect them with diodes and wire. The wiring does the job a printed circuit board does in a kit.

Handwiring costs less than a kit, teaches how a keyboard works, and lets you use any plate or case. It takes care and time: every joint is soldered by hand, and one bad joint can stop a key from working.

### The three parts of a build

1. **Switches in a plate and case.** The plate holds each switch. The case holds the plate, controller and wiring.
2. **The matrix.** Diodes and wires connect switches so a small controller can read them.
3. **The controller and firmware.** A small board scans the matrix and software running on it sends key presses to the computer.

### How a matrix works

A controller has only a few pins, far fewer than the number of keys. Switches are wired in rows and columns. The firmware powers one column at a time and checks every row. When a switch closes a row and column, the firmware knows which key was pressed.

Each switch needs a diode. A diode blocks incorrect paths when several keys are pressed together, preventing ghosting.

### Choose a model

This site currently includes Corne and Cornedeon. Both are split keyboards, with a separate matrix and controller for each half.

- **Corne** has 42 keys: a 3 by 6 column-staggered layout plus 3 thumb keys per half.
- **Cornedeon**, also known as Corne 3 Plus, is a 3D-printable ergonomic split mechanical keyboard. Confirmed variant and handwired details are still being collected.

A handwired build needs a plate and case that do not rely on PCB-only screw holes and have enough room for wiring.

### Further reading

- [QMK hand-wiring guide](https://docs.qmk.fm/hand_wire)
- [Hackaday: The zen of mechanical keyboard wiring](https://hackaday.com/2019/09/27/the-zen-of-mechanical-keyboard-wiring)
- [Building a Handwired Keyboard - Instructables](https://www.instructables.com/Building-a-Handwired-Keyboard/)
- [ScottoKeebs](https://github.com/joe-scotto/scottokeebs)
- [awesome-split-keyboards](https://github.com/diimdeep/awesome-split-keyboards)
