# Wiring the matrix

This is the longest part of the build. Take time and test as you go.

### Plan the matrix

Before soldering, decide how many rows and columns each half has and which controller pins they use. Draw the layout and pin assignments on paper.

If using the official firmware for Corne, wire the halves to match the model firmware's matrix and pin assignments. If wiring differs, write or adapt a keyboard definition.

### Choose a diode direction

Every diode must point the same way and match the firmware diode direction setting. QMK calls this `DIODE_DIRECTION`; ZMK uses `diode-direction`.

In a column-to-row arrangement, use the diode leg furthest from the black stripe at the switch pin and connect the stripe side toward the row wire.

### Steps

1. Seat the switches in the plate and check for bent pins.
2. Mark row-side and column-side pins and use the same arrangement on every switch.
3. Bend a diode leg into a loop and place it over the row-side switch pin.
4. Solder the diode and switch pin. Remove and redo dull, rough or ball-shaped joints.
5. Make each row wire and connect the free diode end of every switch in that row.
6. Make each column wire and solder it to the other switch pin in that column.
7. Test every diode, row and column before connecting the controller.
8. Connect row and column wires to the planned controller pins and record each pin on the drawing.
9. For a wired split, follow the firmware and controller split-wiring documentation before connecting TRRS cables.

Keep row and column wires separate where they cross. Use different wire colours and label each connection.

### Further reading

- [QMK hand-wiring guide](https://docs.qmk.fm/hand_wire)
- [How to hand wire a Planck - RoastPotatoes](https://blog.roastpotatoes.co/guide/2015/11/04/how-to-handwire-a-planck/)
- [Hand wiring a custom keyboard - Matt3o](https://matt3o.com/hand-wiring-a-custom-keyboard/)
- [Keyboard project: behold the matrix](https://alleged.org.uk/pdc/2017/04/17.html)
