# TRACE 04  /  Reusable granular pads for force capture

[Explore the interactive model](https://www.ammarjmahmood.me/trace/) or [download the hardware archive](https://www.ammarjmahmood.me/trace/TRACE-04-hardware.zip). The archive includes parametric Python source, STEP studies, selected STL mockups, geometric checks and a force data utility. This is a CAD concept with illustrative force data. A separate [recorder](recording.md) supports two USB cameras and a dedicated Net F/T sensor. No robot commands or charging functions are included.

## How it works

Support the object, vent both pouches and slide the two shoes out along the slots. Bring the bridge over the object from above. Leave the working end, latch travel, cable boot and any fragile surfaces clear. Set the shoes inward by hand until the vented pouches conform. Lock each shoe mechanically. Evacuate the sealed pouches through separate filtered ports. Once the grains jam, check the pressure and the pose of the object relative to the bridge. Support the object before venting and opening. A narrow key uses two shorter pads. Hot, sharp, very small or deformable objects may need different tooling.

The underlying mechanism is [granular jamming, Brown et al. (2010)](https://arxiv.org/abs/1009.4444). A vacuum inside each flexible pouch stiffens the fill. Holding the tool depends on contact friction, local shape, normal load and mechanical retention. The proposed side pads do not rely on a suction seal against the handle. The paper does not establish the performance of this design.

**First material trial.** Compare a textured high-tear silicone skin with a sealed flexible TPU pouch. Try dry rounded polymer grains with a fine retention filter behind a porous backing. Provide membrane slack at the sides and space for displaced fill. Characterize leaks, tears, wear, pressure decay, contact marks, hysteresis and release. Select thickness, hardness, grain distribution, fill and pressure through restrained coupon tests. Keep an independent vent, isolation valve and pressure readout for each side. Use a regulated source. Verify both pressure channels independently.

**First bench comparison.** Use an inert rounded block, a smooth cylinder and a thin bow. Support each in a catch fixture. Record the two shoe positions, fill mass, pressure in each pouch and object pose after locking. Measure axial slip and twist separately against rigid witness marks through repeated unloaded fits. After engineering a load limit and independent retention, compare displacement during a controlled push, withdrawal and turn. Test pressure loss in containment. Stop on relative motion or pressure drift. A stop behind a shoulder or a keyed drive feature may be necessary. Put any load-bearing stop on the sensor output side. Exclude trials where a safety catch carries load.

## Explore the model

* Choose **Soft pads**, select a cross section and switch between **Open**, **Mold** and **Stiffen**. The schematic treats the grains as a texture. The loose and jammed contact shapes are deliberately identical to illustrate the change of stiffness.
* Choose **See this object in 3D** and change **Pad state**. The open state moves each shoe out 12 mm. **Show object alone** hides the holder. The working end remains integral, with a short lead section on cabled tools. The three states and exploded view are illustrative. No pump or mechanical hardware is controlled.
* In **Key and cylinder**, select **Close-up**, then **Seat key**. Once seated, sweep to 60°. The cylinder has a simple slot without tumblers. In **Two locating pins**, the shorter pin reaches the second bore 6 mm after the pilot. Travel is 30 mm for these two fixtures.
* Choose **Charging handle**, enable **Show test block**, choose a lens and vary **Engagement**. In **Orbit**, section the fixture. The interactive sweep translates the block, while the separate bench film moves the tool. Cable motion is omitted. Switch **Handheld** to **Robot wrist** for a proposed robot input.

## Load path and interfaces

Hand yoke H1 or wrist adapter R2 → six-axis transducer S → output carrier → holder → object. The side rail V1 attaches to the output only. Keep hands, structural braces and stiff cables from connecting the two sides around the sensor. A wrist collar could provide a parallel load path.

The CAD origin is the sensor output face. +Z points toward the work, +Y up, X across the pads. Dimensions in mm. Four Ø6.6 holes use an illustrative 48 mm pitch circle. The Ø82 × 28 transducer and diagonal input holes, the white robot wrist and the 11 mm rear plate are space reservations. The side rail attaches at X −51 and Y ±8. The rear plate, pilots, fasteners and cable exits must be matched to the actual sensor and wrist.

**Mechanical layout.** Bridge B1 is open underneath. The slotted deck spans 164 mm with the shoes seated against Y −56. Two slots per side at Z 44 and 86 allow coarse width adjustment. The bolt heads and hollow vacuum ports show positions only. Design the threads, sliding guides, locking method, load stops, seals, filter support, fittings and hose routing before fabrication. The standard pouch envelope is 23 × 53 × 52 mm, centered at Y −105 and Z 68. The key pouch is 12.8 × 34 × 30 mm at Z 96 with a longer shoe. The body of the wide example has 11 mm of nominal vertical clearance between the raised orange control and the underside of the deck. Check actual finger access and release travel.

**What the pad CAD means.** Green volumes represent occupied space at contact. The code subtracts the local housing from a rounded pouch envelope to illustrate the footprint. These are neither molds nor print files for the membrane. The model does not conserve fill volume or predict contact pressure. The table compares each left pouch before and after this geometric subtraction. The largest difference is on the wide body. Prototype side gussets or increase shoe spacing and recheck contact before attempting that fit. These values are not compression targets or fill fractions.

| Configuration | Backing gap (mm) | Volume difference (mL) | Fraction of relaxed envelope |
|---|---:|---:|---:|
| charge | 80 | 7.4 | 13.0% |
| wide | 106 | 19.7 | 34.5% |
| probe | 58 | 8.6 | 15.0% |
| torque | 64 | 11.9 | 20.9% |
| pins | 74 | 11.5 | 20.2% |
| key | 68 | 14.4 | 25.3% |
| lock | 26 | 1.9 | 15.6% |

## Task references

| STEP suffix | Object or working face | Nominal reference XYZ from output face | First comparison |
|---|---|---|---|
| key | Molded harness housing, 40 × 34 | 0, −105, 176.5 | Correct key orientation vs a corner strike |
| charge | Curved handle and attached lead | 0, −105, 176.5 | Side force at matched depth and cable routing |
| probe | Ø30 contact probe housing | 0, −105, 176.5 | Edge position over repeated touches |
| torque | Manual driver with two broad flats | 0, −105, 176.5 | Axial preload vs torque at matched angle |
| press | Soft 68 × 52 pad | 0, 0, 105 | Button travel at actuation and release |
| roller | Ø40 roller, 60 wide | 0, 0, 122 | Reaction force normal to the work vs tangential drag |
| pull | Upward-facing hook | 0, 21, 113 | Breakaway vs sliding force |

| lock | Short pads on key bow | 0, −105, 157 | Seat before turning around the blade axis |
| pins | Two staggered dowels | 0, −105, 157 on centerline | Compare alignment before and after 6 mm |
| wide | Generic 78 mm pistol body | 0, −105, 175 | Check overhead and downward cable clearance |

Press, roller and hook replace the bridge with a centered plate. Their roots represent proposed joints. The wide trigger handle is a hypothetical fit study. It does not represent a specific connector standard. Recalibrate every tool after jamming. Rotate an offset tool about its own axis to keep its working point centered. A wrist roll around the sensor axis sweeps the tool through an arc.

**Charging study.** An inert handle uses a rounded rectangular nose and matching test block with 42 mm of engagement. The shape is illustrative and has no electrical or vehicle compatibility claim.

## Camera layout

* **Side** uses a removable rail and adjustable ball. Pivot (−100, 0, 78). The insertion preset looks toward (−26, −92, 176.5) beside the exposed plug edge. The seven pad-held examples share this aim. The three centered tools have individual presets in cad/trace.py. The yaw slider explores ±15° around +Y. Lock and recalibrate after any adjustment. No mechanical stop or clamp is specified.
* **External** sits on a separate post, pivot (245,147,115) looking toward (0,−48,140). The diagram shows one possible mounting layout. Place the actual support outside the guarded motion envelope. The stand never transfers load to the sensing stack.
* The previews use ideal pinholes, 63° and 69° vertical fields, respectively. Pick a lens after checking near focus, working distance, glare, lighting and hand occlusion. Both cameras can lose the buried contact. Use a calibrated depth witness or independent travel gauge for seating.
* Fix a fiducial board to the jig and a rigid marker cluster to the tool. Calibrate both cameras, tool-to-marker, sensor-to-tip and fixture-to-port transforms. Use the external camera to estimate motion relative to the jig. Track the fixture from the side when visible and flag disagreements. Preserve missing observations. Avoid interpolating across lost tracking during contact.

## Force and data plan

The direct measurement is net wrench at the sensor. Gravity, acceleration, cable drag, vacuum hose forces and off-axis contact all contribute. Capture a free-space reference at several orientations, estimate mass and center of gravity per head, and characterize cable bias with identical routing. Dress soft hose service loops and test bias with the pump both isolated and running. Check whether the controller already compensates its output. Avoid double compensation. Use a matching constant-pose tare only in quasi-static tests. Dynamic trials require independent inertial compensation or an explicit uncertainty flag.

Given a compensated source wrench (F,M), sensor-origin-to-reference vector r in source axes in metres and axis rotation R from source to desired frame, use **F′ = RF** and **M′ = R(M − r × F)**. This changes the wrench reference point. It cannot identify separate contact patches. See [Modern Robotics, Wrenches](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-4-wrenches/).

For example, the synthetic insertion chart assumes the sensor origin halfway through the puck and r = (0, −105, 190.5) mm. A straight −10 N axial load creates +1.05 N·m about X at the wrist with no free couple at the tip. This example is synthetic and is not a target force. Replace r and R with measured values for each hardware revision. Never use the illustrative coordinates for robot control.

The viewer reads simple numeric CSV files with t, fx, fy, fz, mx, my, mz in seconds, N and N·m. Other columns are ignored by the viewer. It plots imported channels unchanged. The five synthetic traces are independent of the CAD pose. The key turn uses (0, −105, 171) mm from the illustrative sensor center. The latch example uses (0, 21, 127) mm from the illustrative sensor center. The driver and insertion examples use (0, −105, 190.5) mm.

The optional Python utility preserves original CSV columns and appends tip_fx through tip_mz. Example for a file already compensated and expressed in the illustrative aligned axes only

```sh
python3 software/wrench.py example.csv transformed.csv --r-mm 0 -105 190.5 --rotation 1 0 0 0 1 0 0 0 1
python3 -B software/test_wrench.py
```

### Acquisition targets beyond the bench recorder

1. Record force, torque, tool pose and joint angles with source timestamps. Check synchronization between the sensor, robot and cameras.
2. In handheld mode, confirm a vendor-supported independent sensor reader, power and calibration before removing any controller dependency. Use a separate compatible transducer and reader if required. For the first prototype, keep all data capture on a host computer.
3. Record native-rate wrench with source and receive timestamps, sensor serial, calibration ID, saturation state and units. Record both image streams with exposure time, frame index, calibrated pose and validity. Use a common hardware clock or measure clock offset and drift with a shared event. Report measured skew and dropped frames. Keep the native streams.
4. Mark free space, touch, correction, confirmed seat or release, and withdrawal. Keep premature contact, jams, missed tracking and timeouts as separate outcomes. Store task, mount, tool ID, camera setting, operator, fixture pose, routing and calibration with every take. Compare at matched depth or angle.

### First validation sequence

1. Start with an unloaded fit and camera study on an independent stand. Verify grip clearance, line of sight to a marked rim, repeatable tool indexing and cable routing. Compare the actual flange, locating features, fasteners and connector access to drawings.
2. Before any loaded trial, complete joint and retention design, check mass and center of gravity, establish the sensor's combined load envelope, rate the fixture and review the operating limits with the hardware owner. Keep the rig disconnected from charging hardware.
3. On the qualified bench setup, check each axis in both directions against a reference, including an offset application at a measured lever. Compare measured and predicted moment. Repeat with leads dressed and free to detect alternate load paths. Record zero drift, scatter, hysteresis and reference error.
4. Use the flat press tool as the baseline. Then compare centered versus offset axial load. Use inert alignment fixtures. Compare free motion, first touch, seating and withdrawal at matched pose.

## Files, verification and provenance

* cad/models has 20 complete assemblies, two fixture studies, the external camera and selected STEP and STL solids. All STL dimensions are in mm. The camera ball, side rail, shoe and object envelopes are space studies. The controlled vacuum circuit and membrane construction are outside this model.
* cad/motion.py checks the object and fixture at 24 key and 12 twin-pin poses from the two study STEP files. See cad/motion_checks.json. These sampled clearances do not establish continuous collision freedom, robot reach or contact physics.
* cad/verification.json records solid volumes, bounding boxes, assembly round trips and the interference list. The script checks nominal geometry for 20 configurations including matching blocks, at nominal lens poses. It ignores shared faces and overlaps below 0.001 mm³. It does not verify unloaded gaps during a sweep, mesh manufacture, camera trim limits, structure, fatigue, robot reach or vehicle clearances.
* Regenerate inside a fresh directory with `build123d-python /path/to/cad/trace.py` using build123d 0.13.0. Run the motion script from the same output directory.
* To run the interactive page from the full repository, serve its root over HTTP. The viewer reads geometry.bin, a gzip-compressed copy of the generated mesh.json. Rebuild it with `gzip -n -c mesh.json > geometry.bin` after changing the geometry. The static viewer includes Three.js 0.170.0 and OrbitControls. See licenses.txt for third-party notices.
