# Testing and troubleshooting

Test early and often. Fixing a fault while the case is open is much easier than after assembly.

### Test as you build

1. Test each diode in one direction and then reverse the meter leads.
2. Check every row and column for continuity.
3. Check for shorts between rows and columns.
4. Connect one half at a time and press every key.
5. Test the split link with both halves connected.

Do not plug or unplug a TRRS cable while USB is connected. A split link can carry power and can short a controller while hot-plugged.

### Common problems

- **One key does not work:** reflow the switch and diode joints and check diode direction.
- **A whole row or column is dead:** check for a broken wire, a cold joint or an incorrect firmware pin.
- **A key types the wrong character:** check the keymap, row and column mapping, and diode direction.
- **Extra keys register:** a diode may be missing or backwards, or wires may touch.
- **Only one half works:** check TRRS wiring, handedness and which half is connected to USB.
- **Random dropouts:** check cable, connectors and battery or pairing.

### Read matrix positions

QMK can print the matrix position for each press. If the press appears in the console but types the wrong key, investigate firmware. If it does not appear, investigate the wiring.

### Still stuck

Photograph the wiring and describe exactly what happens. Report build or fit problems through the Feedback page.

### Further reading

- [QMK debugging FAQ](https://docs.qmk.fm/faq_debug)
- [QMK testing and debugging](https://docs.qmk.fm/newbs_testing_debugging)
- [QMK Configurator test page](https://config.qmk.fm/#/test/)
- [Bastard Keyboards troubleshooting](https://docs.bastardkb.com/help/troubleshooting.html)
- [splitkb.com key troubleshooting](https://docs.splitkb.com/troubleshooting/key)
