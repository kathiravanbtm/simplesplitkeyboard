# Firmware

Firmware scans the matrix, converts presses into keycodes and sends them to the computer.

### QMK or ZMK

- **QMK** is widely used for wired builds and Pro Micro-style or RP2040 controllers.
- **ZMK** is built for wireless keyboards, usually on nRF52840 boards such as the nice!nano.

For a nice!nano, use ZMK. For a Pro Micro-style board, QMK is usually the simpler path.

### Stock firmware or your own definition

Wire to match the official board when possible. This lets you use the model firmware and customise only the keymap.

If the wiring is different, define your matrix in firmware:

- QMK needs a keyboard definition with row and column pins and `DIODE_DIRECTION`.
- ZMK needs a shield, key scan setup and matrix transform.

### QMK

1. Install QMK and confirm that the model's default keymap compiles.
2. Compile and flash each half.
3. Set handedness with the correct split option or firmware setting.
4. Flash the left and right halves one at a time.

### ZMK

1. Create a config repository from the ZMK template.
2. Add the model shield or a custom shield and keymap.
3. Let GitHub Actions build the firmware.
4. Flash each half and pair it with the other half and your computer.

Start with the default keymap, confirm every key, then personalise it.

### Further reading

- [QMK split keyboard documentation](https://docs.qmk.fm/features/split_keyboard)
- [QMK Configurator](https://config.qmk.fm/)
- [ZMK new keyboard shield guide](https://zmk.dev/docs/development/new-shield)
- [ZMK hardware and supported hardware](https://zmk.dev/docs/hardware)
- [foostan Corne repository](https://github.com/foostan/crkbd)
