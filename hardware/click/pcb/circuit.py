PIN_MAP = {
    1: "DET_A", 2: "GND", 3: "VTOOL", 4: "VTOOL", 5: "GND", 6: "CANH", 7: "FAST", 8: "ID",
    9: "SNS", 10: "GND", 11: "VTOOL", 12: "VTOOL", 13: "GND", 14: "CANL", 15: "GND", 16: "DET_B",
}

R0603 = "Resistor_SMD:R_0603_1608Metric"
C0603 = "Capacitor_SMD:C_0603_1608Metric"
XH = "Connector_JST:JST_XH_S{0}B-XH-A_1x0{0}_P2.50mm_Horizontal"


def res(value, a, b):
    return ("Device:R", R0603, value, {1: a, 2: b})


def cap(value, a, b, footprint=C0603):
    return ("Device:C", footprint, value, {1: a, 2: b})


ROBOT = {
    "J1": ("Connector_Generic:Conn_02x04_Top_Bottom", "Connector_Molex:Molex_Micro-Fit_3.0_43045-0800_2x04_P3.00mm_Horizontal", "ROBOT 24V",
           {1: "VIN_RAW", 2: "VIN_RAW", 3: "CANH", 4: "FAST", 5: "GND", 6: "GND", 7: "CANL", 8: "SNS"}),
    "F1": ("Device:Fuse", "Fuse:Fuse_Littelfuse-NANO2-451_453", "5A", {1: "VIN_RAW", 2: "+24V"}),
    "D1": ("Diode:SMAJ26A", "Diode_SMD:D_SMA", "SMAJ26A", {1: "+24V", 2: "GND"}),
    "C1": ("Device:C_Polarized", "Capacitor_SMD:CP_Elec_8x10", "47u 50V", {1: "+24V", 2: "GND"}),
    "C2": cap("4.7u 50V", "+24V", "GND", "Capacitor_SMD:C_1210_3225Metric"),
    "U1": ("Power_Management:TPS26631PWP", "Package_SO:HTSSOP-20-1EP_4.4x6.5mm_P0.65mm_EP3.4x6.5mm_Mask2.96x2.96mm_ThermalVias", "TPS26631PWP",
           {1: "+24V", 2: "+24V", 3: "+24V", 4: None, 5: None, 6: "+24V", 7: "UVLO", 8: "OVP", 9: "GND", 10: "DVDT",
            11: "ILIM", 12: "MODE", 13: "DET_B", 14: "IMON", 15: "FLT", 16: "GND", 17: None, 18: "VTOOL", 19: "VTOOL", 20: "VTOOL", 21: "GND"}),
    "R1": res("140k", "+24V", "UVLO"),
    "R2": res("10k", "UVLO", "GND"),
    "R3": res("240k", "+24V", "OVP"),
    "R4": res("10k", "OVP", "GND"),
    "C3": cap("10n", "DVDT", "GND"),
    "R5": res("4.64k", "ILIM", "GND"),
    "R6": res("20k", "IMON", "GND"),
    "C4": cap("10n", "IMON", "GND"),
    "R7": res("10k", "DET_B", "GND"),
    "R8": res("10k", "+3V3", "FLT"),
    "R9": res("1k", "FLT", "FLT_MCU"),
    "R10": res("1k", "PWR_EN", "DET_A"),
    "R11": res("10k", "DET_B", "DET_MCU"),
    "JP1": ("Jumper:SolderJumper_2_Open", "Jumper:SolderJumper-2_P1.3mm_Open_RoundedPad1.0x1.5mm", "TERM", {1: "CANH", 2: "TERM"}),
    "R12": res("120", "TERM", "CANL"),
    "JP2": ("Jumper:SolderJumper_2_Open", "Jumper:SolderJumper-2_P1.3mm_Open_RoundedPad1.0x1.5mm", "MODE", {1: "MODE", 2: "GND"}),
    "U2": ("Regulator_Switching:R-78HB5.0-0.5", "Converter_DCDC:Converter_DCDC_RECOM_R-78HB-0.5_THT", "R-78HB5.0-0.5", {1: "+24V", 2: "GND", 3: "+5V"}),
    "C5": cap("10u 16V", "+5V", "GND", "Capacitor_SMD:C_1206_3216Metric"),
    "U3": ("Driver_Motor:DRV8871DDA", "Package_SO:Texas_HTSOP-8-1EP_3.9x4.9mm_P1.27mm_EP2.95x4.9mm_Mask2.4x3.1mm_ThermalVias", "DRV8871",
           {1: "GND", 2: "M_IN2", 3: "M_IN1", 4: "M_ILIM", 5: "+24V", 6: "MOTOR_A", 7: "GND", 8: "MOTOR_B", 9: "GND"}),
    "R13": res("30k", "M_ILIM", "GND"),
    "C6": cap("100n 50V", "+24V", "GND"),
    "U4": ("Interface_CAN_LIN:SN65HVD230", "Package_SO:SOIC-8_3.9x4.9mm_P1.27mm", "SN65HVD230",
           {1: "CAN_TX", 2: "GND", 3: "+3V3", 4: "CAN_RX", 5: None, 6: "CANL", 7: "CANH", 8: "GND"}),
    "C7": cap("100n", "+3V3", "GND"),
    "D2": ("Power_Protection:NUP2105L", "Package_TO_SOT_SMD:SOT-23", "NUP2105L", {1: "CANH", 2: "CANL", 3: "GND"}),
    "R15": res("10k", "FAST", "FAST_MCU"),
    "R16": res("2k", "FAST_MCU", "GND"),
    "D3": ("Diode:BAT54S", "Package_TO_SOT_SMD:SOT-23", "BAT54S", {1: "GND", 2: "+3V3", 3: "FAST_MCU"}),
    "R17": res("2.2k", "+3V3", "ID_MCU"),
    "R18": res("100", "ID_MCU", "ID"),
    "R19": res("10k", "+3V3", "LOCK_SW"),
    "C8": cap("100n", "LOCK_SW", "GND"),
    "J2": ("Connector_Generic:Conn_01x07", "Connector_PinSocket_2.54mm:PinSocket_1x07_P2.54mm_Vertical", "XIAO D0 to D6",
           {1: "IMON", 2: "FAST_MCU", 3: "DET_MCU", 4: "PWR_EN", 5: "ID_MCU", 6: "M_IN2", 7: "FLT_MCU"}),
    "J3": ("Connector_Generic:Conn_01x07", "Connector_PinSocket_2.54mm:PinSocket_1x07_P2.54mm_Vertical", "XIAO 5V to D7",
           {1: "+5V", 2: "GND", 3: "+3V3", 4: "M_IN1", 5: "CAN_RX", 6: "CAN_TX", 7: "LOCK_SW"}),
    "J4": ("Connector_Generic:Conn_01x04", XH.format(4), "LOCK MOTOR", {1: "MOTOR_A", 2: "MOTOR_B", 3: "LOCK_SW", 4: "GND"}),
    "P1": ("Connector_Generic:Conn_02x08_Top_Bottom", "click:SpringPins_2x08", "16 SPRING PINS", dict(PIN_MAP)),
}

TOOL = {
    "P1": ("Connector_Generic:Conn_02x08_Top_Bottom", "click:LandingPads_2x08", "16 GOLD PADS",
           {k: ("DET_LOOP" if v.startswith("DET") else v) for k, v in PIN_MAP.items()}),
    "J1": ("Connector_Generic:Conn_01x08", XH.format(8), "TOOL",
           {1: "VTOOL", 2: "VTOOL", 3: "GND", 4: "GND", 5: "CANH", 6: "CANL", 7: "FAST", 8: "SNS"}),
    "D1": ("Diode:SMAJ26A", "Diode_SMD:D_SMA", "SMAJ26A", {1: "VTOOL", 2: "GND"}),
    "C1": ("Device:C_Polarized", "Capacitor_SMD:CP_Elec_8x10", "100u 50V", {1: "VTOOL", 2: "GND"}),
    "C2": cap("4.7u 50V", "VTOOL", "GND", "Capacitor_SMD:C_1210_3225Metric"),
    "D2": ("Power_Protection:NUP2105L", "Package_TO_SOT_SMD:SOT-23", "NUP2105L", {1: "CANH", 2: "CANL", 3: "GND"}),
    "U1": ("Memory_UniqueID:DS2401Z", "Package_TO_SOT_SMD:SOT-223", "DS2401Z", {1: "ID", 2: "GND", 3: None, 4: "GND"}),
    "R1": res("10k", "VTOOL", "LED_A"),
    "D3": ("Device:LED", "LED_SMD:LED_0603_1608Metric", "GREEN", {1: "GND", 2: "LED_A"}),
}

MINI_MAP = {1: "V_SERVO", 2: "GND", 3: "DATA", 4: "V_SERVO", 5: "GND", 6: "DATA"}

MINI_ROBOT = {
    "P1": ("Connector_Generic:Conn_01x06", "click:SpringPins_Ring6", "6 SPRING PINS", dict(MINI_MAP)),
    "J1": ("Connector_Generic:Conn_01x03", "click:ServoWires_3", "SERVO CABLE", {1: "V_SERVO", 2: "GND", 3: "DATA"}),
}

MINI_TOOL = {
    "P1": ("Connector_Generic:Conn_01x06", "click:LandingPads_Ring6", "6 GOLD PADS", dict(MINI_MAP)),
    "J1": ("Connector_Generic:Conn_01x03", "click:ServoWires_3", "TOOL CABLE", {1: "V_SERVO", 2: "GND", 3: "DATA"}),
    "C1": cap("10u 25V", "V_SERVO", "GND", "Capacitor_SMD:C_1206_3216Metric"),
}

BLOCKS = {
    "robot_board": [
        ("Robot cable and input protection", ["J1", "F1", "D1", "C1", "C2"]),
        ("Hot swap switch for the tool pins", ["U1", "R1", "R2", "R3", "R4", "C3", "R5", "R6", "C4", "JP2"]),
        ("Mate loop and enable", ["R10", "R7", "R11", "R8", "R9"]),
        ("5 V supply", ["U2", "C5"]),
        ("Controller module, Seeed XIAO ESP32 S3", ["J2", "J3"]),
        ("CAN bus", ["U4", "C7", "D2", "JP1", "R12"]),
        ("Lock motor", ["U3", "R13", "C6", "J4", "R19", "C8"]),
        ("Fast line and tool ID", ["R15", "R16", "D3", "R17", "R18"]),
        ("Spring pins to the tool", ["P1"]),
    ],
    "tool_board": [
        ("Landing pads", ["P1"]),
        ("Tool connector", ["J1"]),
        ("Protection and storage", ["D1", "C1", "C2", "D2"]),
        ("Tool ID and power light", ["U1", "R1", "D3"]),
    ],
    "mini_robot_board": [("Servo cable from the arm", ["J1"]), ("Spring pins to the tool", ["P1"])],
    "mini_tool_board": [("Landing pads", ["P1"]), ("Cable to the tool", ["J1"]), ("Storage", ["C1"])],
}

BOARDS = {"robot_board": ROBOT, "tool_board": TOOL, "mini_robot_board": MINI_ROBOT, "mini_tool_board": MINI_TOOL}


def nets(parts):
    out = {}
    for ref, (_, _, _, pins) in parts.items():
        for pin, net in pins.items():
            if net:
                out.setdefault(net, set()).add((ref, str(pin)))
    return out


def check_neighbours():
    bad = []
    for a, na in PIN_MAP.items():
        for b, nb in PIN_MAP.items():
            if a >= b:
                continue
            ca, ra = (a - 1) % 8, (a - 1) // 8
            cb, rb = (b - 1) % 8, (b - 1) // 8
            if max(abs(ca - cb), abs(ra - rb)) == 1 and "VTOOL" in (na, nb):
                other = nb if na == "VTOOL" else na
                if other not in ("VTOOL", "GND"):
                    bad.append((a, b, na, nb))
    return bad


if __name__ == "__main__":
    for name, parts in BOARDS.items():
        single = [n for n, p in nets(parts).items() if len(p) < 2]
        print(name, len(parts), "parts", len(nets(parts)), "nets", "single pin nets:", single)
    print("24 V pins next to a data pin:", check_neighbours())
