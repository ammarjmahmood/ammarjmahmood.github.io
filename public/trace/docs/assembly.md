# TRACE bench guide

This guide covers a supported dry fit, air circuit and data connections. Work on an inert bench fixture. The illustrated hardware has no load rating. It lacks production joints, fastener specifications, seals, camera retention and validated protection against drops. Do not connect to a vehicle, energized plug or moving robot.

![Exploded view showing the wrist proxy, sensor, side rail, bridge, two shoes and driver](../media/robot.png)

## Assemble a supported mockup

1. Choose one [complete STEP assembly](../cad/models/) as a dimensional reference. Start with `TRACE_hand_charge.step` and its `J_charge` block. For the short pad study, choose `TRACE_hand_lock.step` and `study_lock.step`. Keep the object independently supported.
2. Match the actual sensor drawing against **both** plates before making parts. In the exploded view the white wrist proxy and rear adapter sit behind the sensor. The handheld version replaces them with a yoke and two grips. Keep the operator and all rigid supports on the input side. The sensor model is an envelope. Neither face matches a specified commercial sensor.
3. Locate the slotted B1 bridge on the output face and attach the V1 rail on the same side. Do not bridge the sensing gap with rigid parts. For the roller, press or hook use D0 in place of B1.
4. Place a left and a right shoe under the deck. Each has two locking positions at Z 44 and 86 mm. Use the standard pair for the handle and the short-pad pair for the key. Confirm that both shoes can slide out and that the controls and cable clear the full path. The CAD fastener heads are position markers.
5. Prototype a sealed membrane coupon with loose folds and a filter. Test the empty seam for leaks before adding measured dry grains. Reserve slack for displacement. The green volumes in STEP represent the space occupied at contact. Printing these shapes solid will prevent molding. Keep grains out of all tubing.
6. With both branches vented, position the supported object between the pads. Set the shoes gently against the housing and lock them in place. Check the working end and cable boot. Index the object to the bridge with witness marks. Keep a catch underneath.
7. Aim the swivel at the entry rim and position the separate camera for a clear view of both approach and withdrawal. Verify focus using a ruler at the rim. Recalibrate after moving a camera or changing a pad. Arrange loose service loops and check for forces from cable motion.

## Air and signal routing

![Two independent vacuum branches and the electrical block diagram](schematic.svg)

The diagram shows the proposed plumbing and signal paths. BOM IDs refer to [the sourcing sheet](bom.csv). Use only vacuum-rated fittings validated against the selected pressure range. The pump gauge cannot read isolated branches.

* Air travels from each pouch through its grain filter to a tee with a pressure tap and a filtered atmospheric vent. Place each isolation valve between this tee and the common manifold. Use a limiter at the source. Check hose collapse and leaks on blanks first.
* During a supported coupon trial, close each vent before using the regulated source. Isolate each branch and record its pressure decay separately. Reopen the vents only with the object supported. Abort if the skin pinches, leaks or shifts. No vacuum setpoint has been qualified.
* Use a dry, unused pump. Neither a hose clamp nor a check valve provides independent mechanical retention. Prototype a restrained failure test before a working load is considered.

### Electrical connections

| Device | Host or board connection | Check |
|---|---|---|
| Two C1 cameras | Separate USB ports on the host | Confirm distinct IDs and simultaneous capture |
| F1 transducer | Vendor cable to matching Net Box | Verify serial pair, SI units and calibration |
| Net Box | Dedicated host Ethernet and vendor-approved power | Confirm sample rate, counts per unit and RDT availability |
| P2 Pico H | P3 USB data cable to host | Optional pressure logging controller |
| Left P1 breakout | VIN to 3V3 OUT, GND to GND, SDA to GP4 and SCL to GP5 | I²C0, address 0x18 |
| Right P1 breakout | VIN to 3V3 OUT, GND to GND, SDA to GP6 and SCL to GP7 | I²C1, address 0x18 |

Both breakouts have the same address. Use separate buses and verify labels against the [Pico pinout](https://pip-assets.raspberrypi.com/categories/610-raspberry-pi-pico/documents/RP-008309-DS-1-Pico-R3-A4-Pinout.pdf) and [Adafruit breakout guide](https://learn.adafruit.com/adafruit-mprls-ported-pressure-sensor-breakout/pinouts). The pressure branch is a wiring proposal. The host recorder currently captures two image streams and the wrench. Separate pressure firmware and calibration are still required.

## What would qualify the grip?

Compare the same inert housing in a rigid reference holder and the pads. Start with an unloaded supported fit. A qualified fixture and defined force, torque and pressure limits must precede load tests. Set allowable slip and timing uncertainty from the task tolerances before collecting results. Use the [blank log](trials.csv).

| Study | Record | Failure signal |
|---|---|---|
| Repeat the fit from vented state | Initial tool pose, pressure in each pad, grain mass | Pose scatter larger than available alignment clearance |
| Hold on a contained fixture | Pressure decay, axial slip, angular drift | Uncommanded movement or a leaking branch |
| Insert, withdraw, then twist separately | Independent travel, wrench and witness marks | Early slip, distortion or load carried by the catch |
| Check timing | Common visible event with independent force reference | Unknown offset or dropped data at contact |
| Controlled loss of vacuum in containment | Catch behavior and object displacement | Escape, damage or an unsafe release path |

Discard load measurements when a support contacts the tool, a pressure channel fails or a witness mark moves. No physical results have been collected.
