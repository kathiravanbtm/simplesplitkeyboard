# Parts and tools

### Parts

Counts below are for the whole keyboard.

- **Switches:** one per key, plus 2 to 4 spares.
- **Diodes:** one per switch. Through-hole 1N4148 diodes are common.
- **Keycaps:** one set matching the switch type.
- **Controllers:** two, one for each half. Pro Micro-compatible boards are common for wired builds. A nice!nano is common for wireless ZMK builds.
- **For a wired split:** two TRRS jacks and one TRRS cable.
- **For a wireless split:** one battery for each half, using only the controller and battery combination documented by its manufacturer.
- **Wire:** insulated single-core wire for rows and columns, plus short lengths for controller and jack connections.
- **Solder:** rosin-core solder.
- **Case and plate:** printed from verified files, plus the screws or inserts the file calls for.
- **Optional:** hot glue, heat-shrink, kapton tape, or pin headers and sockets.

Check how many pins a controller exposes. A Pro Micro-style board usually exposes enough pins for a Corne-style split, while custom layouts may need another board or a different pin plan.

### Tools

- Soldering iron of at least 25 watts
- Flush cutters and wire strippers
- Tweezers or needle-nose pliers
- Multimeter with continuity and diode test modes
- Helping hands or a soldering stand
- Flux, solder wick and isopropyl alcohol
- Fan or fume extractor

### Safety

Solder in a ventilated space and wash your hands after handling leaded solder. Rest the iron in a stand and keep flammable items away.

Check battery polarity before connecting a lithium battery to a wireless controller. A reversed battery can destroy the board and create a fire risk. Never use a puffed, damaged or punctured battery.

Do not plug or unplug a TRRS cable while USB is connected.

### Further reading

- [Adafruit guide to excellent soldering](https://learn.adafruit.com/adafruit-guide-excellent-soldering)
- [QMK hand-wiring guide: parts list](https://docs.qmk.fm/hand_wire)
- [SparkFun Pro Micro hookup guide](https://learn.sparkfun.com/tutorials/pro-micro--fio-v3-hookup-guide)
- [ZMK hardware integration](https://zmk.dev/docs/hardware-integration)
